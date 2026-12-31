#!/usr/bin/env node
/**
 * scripts/generate_kdp_aplus_pack.mjs
 *
 * Generates ready-to-upload Amazon KDP A+ Content PNG modules (exact 970 x 600 px)
 * plus a stitched "From the Publisher" full-page preview and alt-text guide
 * for HistoryStep GCSE KDP Paperbacks.
 *
 * Usage:
 *   node scripts/generate_kdp_aplus_pack.mjs --unit=edexcel_medicine
 *   node scripts/generate_kdp_aplus_pack.mjs --unit=weimar_nazi_germany
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');
const QRCode = require('qrcode');
const sharp = require('sharp');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DEFAULT_OUT_BASE = 'G:\\My Drive\\HistoryStep Exports\\kdp';

const UNITS = {
  edexcel_medicine: {
    unitId: 'edexcel_medicine',
    slug: 'edexcel-medicine',
    paperPill: 'FOR EDEXCEL GCSE (9–1) · PAPER 1',
    shortTitle: 'Medicine Through Time',
    subtitle: 'c1250–present & The British Sector of the Western Front, 1914–18',
    pages: 104,
    spreads: 27,
    ktSpan: 'KT 1–KT 5',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_medicine'),
    otherPreviewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_weimar'),
    otherTitle: 'Weimar & Nazi Germany (Paper 3)',
    otherMeta: '96p · 23 Spreads · 120 Quiz Qs · Unseen Mock',
    shots: {
      leftSpread: 'p06_spread01_knowledge.png',
      rightSpread: 'p07_spread01_blurt.png',
      whosWho: 'p62_whos_who_1.png',
      quiz: 'p64_quiz_kt1_1.png',
      mock: 'p82_practice_secA.png',
      model: 'p78_models_1.png',
      cover: 'cover_front.png',
    },
    altPrefix: 'For Edexcel GCSE Medicine Through Time 1-Min Blurt Book',
  },
  weimar_nazi_germany: {
    unitId: 'weimar_nazi_germany',
    slug: 'weimar-nazi-germany',
    paperPill: 'FOR EDEXCEL GCSE (9–1) · PAPER 3',
    shortTitle: 'Weimar & Nazi Germany',
    subtitle: '1918–1939 · Option 31 (1HI0/31) · Updated for the Current Edexcel Spec',
    pages: 96,
    spreads: 23,
    ktSpan: 'KT 1–KT 4',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_weimar'),
    otherPreviewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_medicine'),
    otherTitle: 'Medicine Through Time (Paper 1)',
    otherMeta: '104p · 27 Spreads · 120 Quiz Qs · Unseen Mock',
    shots: {
      leftSpread: 'p06_spread01_knowledge.png',
      rightSpread: 'p07_spread01_blurt.png',
      whosWho: 'p54_whos_who_1.png',
      quiz: 'p56_quiz_kt1_1.png',
      mock: 'p75_practice_secB.png',
      model: 'p73_models_4.png',
      cover: 'cover_front.png',
    },
    altPrefix: 'For Edexcel GCSE Weimar and Nazi Germany 1-Min Blurt Book',
  },
  cme_new: {
    unitId: 'cme_new',
    slug: 'conflict-in-the-middle-east',
    paperPill: 'FOR EDEXCEL GCSE (9–1) · PAPER 2P',
    shortTitle: 'Conflict in the Middle East',
    subtitle: '1945–1995 · Option P5 (1HI0/P5) · Updated for the Current Edexcel Spec',
    pages: 96,
    spreads: 16,
    ktSpan: 'KT 1–KT 3',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_cme'),
    otherPreviewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_eee'),
    otherTitle: 'Early Elizabethan England (Paper 2B)',
    otherMeta: '94p · 12 Spreads · 4 Maps · 2 Unseen Mocks',
    shots: {
      leftSpread: 'p06_spread01_knowledge.png',
      rightSpread: 'p07_spread01_blurt.png',
      card1: 'p42_atlas_1.png',
      card2: 'p48_quiz_kt1_1.png',
      card3: 'p66_practice_secA.png',
      card4: 'p62_models_1.png',
      cover: 'cover_front.png',
    },
    module3Headline: '4-Map Atlas, 120 Quizzes, 2 Unseen Mocks & Grade 9 Models',
    module3Cards: [
      { tag: '4-MAP TERRITORIAL ATLAS', title: '1947–1995 Maps & Terms', sub: 'Original Natural Earth maps (1947, 1949, 1967, 1995 Oslo II) plus balanced terminology & UN resolutions.' },
      { tag: '120 QUICK-FIRE Qs + KEY', title: 'Quick-Fire Retrieval Quizzes', sub: '1-line & 2-line recall across KT 1–KT 3 + three Mixed-KT Challenges + complete Answer Key.' },
      { tag: '2 UNSEEN MOCKS · 12 WRITING PP.', title: 'Two Full Paper 2P Mocks', sub: 'TWO 32-mark 2026+ unseen papers (55 mins each) with 12 ruled writing pages & Feedback QRs.' },
      { tag: 'LEVEL 3 / GRADE 9 MODELS', title: 'Annotated Answers & Labs', sub: 'Calibrated Q1(a)/(b), Q2 & Q3 answers with Grade 5→9 Upgrade Labs, Plans & traps to avoid.' },
    ],
    mockFeatureRow: 'TWO Full Unseen Practice Papers + 12 ruled exam writing pages',
    modelFeatureRow: 'Annotated Level 3 / Grade 9 models + Grade 5→9 Labs & Feedback QRs',
    archiveFeatureRow: '100% genuine museum archives & engraved historical maps',
    seriesNote: '<b>Explore the HistoryStep Edexcel GCSE Series:</b> Available in Paperback &amp; Kindle across core Edexcel (1HI0) options including Medicine Through Time (P1), Early Elizabethan England (P2B), The Cold War (P2P), Weimar &amp; Nazi Germany (P3), and a growing Edexcel range at historystep.co.uk.',
    altPrefix: 'For Edexcel GCSE Middle East 1945-95 1-Min Blurt Book',
    module3Alt: '4-Map Middle East atlas, 120 quiz questions, 2 unseen Paper 2P mocks and Grade 9 models',
  },
  gcse_cold_war: {
    unitId: 'gcse_cold_war',
    slug: 'gcse-cold-war-1941-1991',
    paperPill: 'FOR EDEXCEL GCSE (9–1) · PAPER 2P',
    pillTitle: 'Cold War (1941–91)',
    shortTitle: 'Superpower Relations & the Cold War',
    subtitle: '1941–1991 · Option P4 (1HI0/P4) · Updated for the Current Edexcel Spec',
    pages: 96,
    spreads: 12,
    ktSpan: 'KT 1–KT 3',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_cold_war'),
    otherPreviewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_eee'),
    otherTitle: 'Early Elizabethan England (Paper 2B)',
    otherMeta: '94p · 12 Spreads · 4 Maps · 2 Unseen Mocks',
    shots: {
      leftSpread: 'p06_spread01_knowledge.png',
      rightSpread: 'p07_spread01_blurt.png',
      card1: 'p35_atlas_2.png',
      card2: 'p46_quiz_kt1_1.png',
      card3: 'p64_practice_secA.png',
      card4: 'p60_models_1.png',
      cover: 'cover_front.png',
    },
    module3Headline: '6-Map Atlas, 120 Quizzes, 2 Unseen Mocks & Grade 9 Models',
    module3Cards: [
      { tag: '6-MAP ATLAS & TRAP BUSTER', title: 'Cold War Maps & Summits', sub: '6 original Natural Earth maps (1945–91), Summits & Leaders wave plus Examiner Trap Buster.' },
      { tag: '120 QUICK-FIRE Qs + KEY', title: 'Quick-Fire Retrieval Quizzes', sub: '1-line & 2-line recall across KT 1–KT 3 + three Mixed-KT Challenges + complete Answer Key.' },
      { tag: '2 UNSEEN MOCKS · 12 WRITING PP.', title: 'Two Full Paper 2P Mocks', sub: 'TWO 32-mark 2026+ unseen papers (55 mins each) with 12 ruled writing pages & Feedback QRs.' },
      { tag: 'LEVEL 3 / GRADE 9 MODELS', title: 'Annotated Answers & Labs', sub: 'Calibrated Q1(a)/(b), Q2 & Q3 answers with Grade 5→9 Upgrade Labs & live Feedback QRs.' },
    ],
    mockFeatureRow: 'TWO Full Unseen Practice Papers + 12 ruled exam writing pages',
    modelFeatureRow: 'Annotated Level 3 / Grade 9 models + Grade 5→9 Labs & Feedback QRs',
    archiveFeatureRow: '100% genuine museum archives & engraved historical maps',
    seriesNote: '<b>Explore the HistoryStep Edexcel GCSE Series:</b> Available in Paperback &amp; Kindle across core Edexcel (1HI0) options including Medicine Through Time (P1), Early Elizabethan England (P2B), The Cold War (P2P), Weimar &amp; Nazi Germany (P3), and a growing Edexcel range at historystep.co.uk.',
    altPrefix: 'For Edexcel GCSE Cold War 1941-91 1-Min Blurt Book',
    module3Alt: '6-Map Cold War atlas, 120 quiz questions, 2 unseen Paper 2P mocks and Grade 9 models',
  },
  eee: {
    unitId: 'eee',
    slug: 'early-elizabethan-england',
    paperPill: 'FOR EDEXCEL GCSE (9–1) · PAPER 2B',
    shortTitle: 'Early Elizabethan England',
    subtitle: '1558–1588 · Option B4 (1HI0/B4) · Updated for the Current Edexcel Spec',
    pages: 94,
    spreads: 12,
    ktSpan: 'KT 1–KT 3',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_eee'),
    otherPreviewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_cold_war'),
    otherTitle: 'Superpower Relations & the Cold War (Paper 2P)',
    otherMeta: '96p · 12 Spreads · 6 Maps · 2 Unseen Mocks',
    shots: {
      leftSpread: 'p06_spread01_knowledge.png',
      rightSpread: 'p07_spread01_blurt.png',
      card1: 'p36_atlas_3.png',
      card2: 'p42_quiz_kt1_1.png',
      card3: 'p62_practice_secA.png',
      card4: 'p56_models_1.png',
      cover: 'cover_front.png',
    },
    module3Headline: '4-Map Atlas, Plot Matrices, 2 Unseen Mocks & Grade 9 Models',
    module3Cards: [
      { tag: '4-MAP ATLAS & MATRICES', title: 'Armada, Plots & Essay Lab', sub: '4 original Natural Earth maps (Threats, Northern Earls, Armada & Roanoke), 4-Plot Matrix & Essay Lab.' },
      { tag: '120 QUICK-FIRE Qs + KEY', title: 'Quick-Fire Retrieval Quizzes', sub: '1-line & 2-line recall across KT 1–KT 3 + three Mixed-KT Challenges + complete Answer Key.' },
      { tag: '2 UNSEEN MOCKS · 12 WRITING PP.', title: 'Two Full Paper 2B Mocks', sub: 'TWO 32-mark 2026+ unseen papers (55 mins each) with 12 ruled writing pages & Feedback QRs.' },
      { tag: 'LEVEL 4 / GRADE 9 MODELS', title: 'Annotated Answers & Labs', sub: 'Calibrated Q1(a)/(b), Q2 (12m) & Q3/4 (16m) models teaching the 2024+ 3-Aspect rule & QRs.' },
    ],
    mockFeatureRow: 'TWO Full Unseen Practice Papers + 12 ruled exam writing pages',
    modelFeatureRow: 'Annotated Level 4 / Grade 9 models + 3-Aspect Labs & Feedback QRs',
    archiveFeatureRow: '100% genuine museum archives & engraved historical maps',
    seriesNote: '<b>Explore the HistoryStep Edexcel GCSE Series:</b> Available in Paperback &amp; Kindle across core Edexcel (1HI0) options including Medicine Through Time (P1), Early Elizabethan England (P2B), The Cold War (P2P), Weimar &amp; Nazi Germany (P3), and a growing Edexcel range at historystep.co.uk.',
    altPrefix: 'For Edexcel GCSE Early Elizabethan England 1-Min Blurt',
    module3Alt: '4-Map Elizabethan atlas, 120 quiz questions, 2 unseen Paper 2B mocks and Grade 9 models',
  },
  crime_punishment: {
    unitId: 'crime_punishment',
    slug: 'gcse-crime-punishment-c1000-present',
    paperPill: 'FOR EDEXCEL GCSE (9–1) · PAPER 1',
    shortTitle: 'Crime & Punishment in Britain',
    subtitle: 'c1000–present & Whitechapel, c1870–c1900 · Option 10',
    pages: 98,
    spreads: 21,
    ktSpan: 'KT 1–KT 5',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_crime'),
    otherPreviewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_medicine'),
    otherTitle: 'Medicine Through Time (Paper 1)',
    otherMeta: '104p · 27 Spreads · 120 Quiz Qs · Unseen Mock',
    shots: {
      leftSpread: 'p06_spread01_knowledge.png',
      rightSpread: 'p07_spread01_blurt.png',
      card1: 'p52_whitechapel_map.png',
      card2: 'p56_quiz_kt1_1.png',
      card3: 'p74_practice_secA.png',
      card4: 'p91_evidence.png',
      cover: 'cover_front.png',
    },
    module3Headline: 'Whitechapel Map, Q2(b) Matcher, 120 Quizzes & Unseen Mock',
    module3Cards: [
      { tag: 'WHITECHAPEL MAP & MATCHER', title: '1888 Precinct & Q2(b) Key', sub: 'Engraved GIS Whitechapel street atlas plus exact archive matcher so students stop losing Q2(b) marks.' },
      { tag: '120 QUICK-FIRE Qs + KEY', title: 'Quick-Fire Retrieval Quizzes', sub: 'KT 1–KT 5 plus 20-question Mixed-Era Synoptic Challenge & complete 6-page Answer Key.' },
      { tag: 'UNSEEN 52M MOCK · 8 WRITING PP.', title: 'Full Paper 1 + 8 Pages', sub: 'Complete 2026+ unseen Paper 1 (1h 20m) with Punch & TNA MEPO 3/140 sources + QR.' },
      { tag: 'GRADE 9 MODELS & COUNTDOWN', title: 'Essays + 18 Killer Facts', sub: 'Annotated Q1–Q6 models (+4 SPaG bank), 7-Day Countdown & Night-Before 18-Fact Sheet.' },
    ],
    mockFeatureRow: 'Full Unseen 52m Paper 1 + 8 ruled exam writing pages',
    modelFeatureRow: 'Grade 9 Q1–Q6 models, 18 Killer Facts & Feedback QR',
    archiveFeatureRow: '100% genuine Public Domain museum archives',
    seriesNote: '<b>Explore the HistoryStep Edexcel GCSE Series:</b> Available in Paperback &amp; Kindle across core Edexcel (1HI0) options including Medicine Through Time (P1), Early Elizabethan England (P2B), The Cold War (P2P), Weimar &amp; Nazi Germany (P3), and a growing Edexcel range at historystep.co.uk.',
    altPrefix: 'For Edexcel GCSE Crime and Punishment 1-Min Blurt Book',
    module3Alt: 'Whitechapel map, 120 quiz questions, unseen Paper 1 mock and 18 killer facts sheet',
  },
  aqa_he_elizabeth_2027_spanish_armada: {
    isAqaSite: true,
    unitId: 'aqa_he_elizabeth_2027_spanish_armada',
    studioUrl: 'https://historystep.co.uk/?unit=aqa_elizabethan_england&lesson=lesson_13&site=2027',
    paperPill: 'FOR AQA GCSE (8145) · FOR 2027 EXAMS',
    pillTitle: 'Spanish Armada (1588)',
    shortTitle: 'The Spanish Armada (1588)',
    subtitle: 'AQA 8145/2B/C · 2027 Historic Environment · 16 Marks (0 SPaG)',
    pages: 60,
    spreads: 7,
    ktSpan: 'All 7 AQA Criteria',
    accentPrimary: '#4a154b',
    accentGold: '#c9973b',
    accentCream: '#faf6fb',
    boardLine: 'AQA GCSE History (8145/2B/C) · 2027 Historic Environment',
    boardShort: 'AQA GCSE History (8145)',
    nonEndorse: 'Independent study guide aligned to AQA GCSE History (8145/2B/C); not endorsed by or affiliated with AQA.',
    voiceLine: '7 Free 1-Min Blurt Recaps + 9 Narrated Site & Map Guides',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_aqa_2027_armada'),
    otherPreviewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_aqa_2027_hastings'),
    otherTitle: 'The Battle of Hastings (1066) — 2027',
    otherMeta: 'AQA 8145/2B/A · 60p · 16m Masterclass',
    shots: {
      leftSpread: 'p06_crit1_knowledge.png',
      rightSpread: 'p07_crit1_blurt.png',
      map1: 'p20_phase1_map.png',
      map2: 'p22_phase2_map.png',
      map3: 'p24_phase3_map.png',
      card1: 'p26_pd_gallery.png',
      card2: 'p30_technique.png',
      card3: 'p32_quiz_1.png',
      card4: 'p38_model_1.png',
      cover: 'cover_front.png',
    },
    module1Headline: 'All 7 AQA Criteria on Calm 2-Page Facing Blurt Spreads',
    module1Sub: '60 focused A4 pages locked exclusively to the 2027 Spanish Armada site — zero 2028/2029 filler.',
    module3Headline: 'PD Plates, Tour-Guide Trap Lab, 60 Quiz Qs & Grade 9 Models',
    module3Cards: [
      { tag: '7 PD / CC0 PLATES', title: 'Archival Plate Gallery', sub: 'Pine 1739 engravings, Luyken Antwerp blockade, Gravelines & 1587 Cadiz chart (all PD/CC0).' },
      { tag: '16 MARKS · 0 SPaG', title: 'Tour-Guide Trap Lab', sub: 'AQA L1–L4 AO1/AO2 matrix, Level 2 vs Level 4 upgrade & command-word discipline.' },
      { tag: '60 QUICK-FIRE Qs + KEY', title: 'Open-Ended Recall Quiz', sub: 'Sets 1–6 across all 7 criteria with bolded mark-bearing Answer Key at the back.' },
      { tag: '6 ESSAYS (350–435w)', title: 'M1–M3 & U1–U3 Models', sub: '3 worked models + 3 unseen Q4 packs with 6 full 8.5 mm ruled writing pages.' },
    ],
    altPrefix: 'For AQA 2027 Spanish Armada 16-Mark Masterclass',
    module2Alt: 'Three Spanish Armada monochrome tactical maps, 7 1-Min Blurt recaps and free Studio Audio QR',
    module3Alt: 'Armada archival plates, AQA Tour-Guide Trap lab, 60 quiz questions and Grade 9 Q4 model',
    module4Alt: 'HistoryStep AQA 2027 Historic Environment comparison and Hastings companion book',
  },
  aqa_he_norman_2027_battle_of_hastings: {
    isAqaSite: true,
    unitId: 'aqa_he_norman_2027_battle_of_hastings',
    studioUrl: 'https://historystep.co.uk/?unit=aqa_norman_england&lesson=lesson_13&site=2027',
    paperPill: 'FOR AQA GCSE (8145) · FOR 2027 EXAMS',
    pillTitle: 'Battle of Hastings (1066)',
    shortTitle: 'The Battle of Hastings (1066)',
    subtitle: 'AQA 8145/2B/A · 2027 Historic Environment · 16 Marks (0 SPaG)',
    pages: 60,
    spreads: 7,
    ktSpan: 'All 7 AQA Criteria',
    accentPrimary: '#1a365d',
    accentGold: '#b58938',
    accentCream: '#f6f8fc',
    boardLine: 'AQA GCSE History (8145/2B/A) · 2027 Historic Environment',
    boardShort: 'AQA GCSE History (8145)',
    nonEndorse: 'Independent study guide aligned to AQA GCSE History (8145/2B/A); not endorsed by or affiliated with AQA.',
    voiceLine: '7 Free 1-Min Blurt Recaps + 10 Narrated Site & Map Guides',
    previewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_aqa_2027_hastings'),
    otherPreviewDir: path.join(ROOT, 'temp_backups', 'kdp_previews_aqa_2027_armada'),
    otherTitle: 'The Spanish Armada (1588) — 2027',
    otherMeta: 'AQA 8145/2B/C · 60p · 16m Masterclass',
    shots: {
      leftSpread: 'p06_crit1_knowledge.png',
      rightSpread: 'p07_crit1_blurt.png',
      map1: 'p20_phase1_map.png',
      map2: 'p22_phase2_map.png',
      map3: 'p24_phase3_map.png',
      card1: 'p26_pd_gallery.png',
      card2: 'p30_technique.png',
      card3: 'p32_quiz_1.png',
      card4: 'p38_model_1.png',
      cover: 'cover_front.png',
    },
    module1Headline: 'All 7 AQA Criteria on Calm 2-Page Facing Blurt Spreads',
    module1Sub: '60 focused A4 pages locked exclusively to the 2027 Battle of Hastings site — zero 2028/2029 filler.',
    module3Headline: 'Bayeux Plates, Tour-Guide Trap Lab, 60 Quiz Qs & Grade 9 Models',
    module3Cards: [
      { tag: '7 PUBLIC DOMAIN PLATES', title: 'Bayeux & 1865 Abbey Plate', sub: 'Five PD Bayeux scenes, Arbo 1870 Stamford Bridge & 1865 Battle Abbey engraving (all PD).' },
      { tag: '16 MARKS · 0 SPaG', title: 'Tour-Guide Trap Lab', sub: 'AQA L1–L4 AO1/AO2 matrix, Level 2 vs Level 4 upgrade & Chronicle qualification rule.' },
      { tag: '60 QUICK-FIRE Qs + KEY', title: 'Open-Ended Recall Quiz', sub: 'Sets 1–6 across all 7 criteria with bolded mark-bearing Answer Key at the back.' },
      { tag: '6 ESSAYS (350–435w)', title: 'M1–M3 & U1–U3 Models', sub: '3 worked models + 3 unseen Q4 packs with 6 full 8.5 mm ruled writing pages.' },
    ],
    altPrefix: 'For AQA 2027 Battle of Hastings 16-Mark Masterclass',
    module2Alt: 'Three Battle of Hastings monochrome tactical maps, 7 1-Min Blurt recaps and free Studio Audio QR',
    module3Alt: 'Bayeux Tapestry plates, AQA Tour-Guide Trap lab, 60 quiz questions and Grade 9 Q4 model',
    module4Alt: 'HistoryStep AQA 2027 Historic Environment comparison and Armada companion book',
  },
};

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function qrSvg(url) {
  const qr = QRCode.create(url, { margin: 0, errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  let d = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (data[r * size + c]) d += `M${c},${r}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${size + 2} ${size + 2}" shape-rendering="crispEdges"><rect x="-1" y="-1" width="${size + 2}" height="${size + 2}" fill="#ffffff"/><path fill="#000000" d="${d}"/></svg>`;
}

function fontFacesCss() {
  const fontsDir = 'file:///c:/Projects/historystep/public/fonts';
  return `
    @font-face {
      font-family: 'Lora';
      src: url('${fontsDir}/lora-normal-latin-_JOuMwr7Iw.woff2') format('woff2');
      font-weight: 400 700;
      font-style: normal;
    }
    @font-face {
      font-family: 'Inter';
      src: url('${fontsDir}/inter-normal-latin-B_l0c06P.woff2') format('woff2');
      font-weight: 400 800;
      font-style: normal;
    }
  `;
}

async function toDataUri(absPath, maxWidth = 900) {
  if (!fs.existsSync(absPath)) throw new Error(`Missing required asset: ${absPath}`);
  const buf = await sharp(absPath)
    .resize({ width: maxWidth, fit: 'inside', withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toBuffer();
  return `data:image/png;base64,${buf.toString('base64')}`;
}

function baseCss() {
  return `
    ${fontFacesCss()}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 970px;
      height: 600px;
      overflow: hidden;
      font-family: 'Inter', -apple-system, sans-serif;
      background: #faf7f0;
      color: #0f243e;
    }
    .canvas {
      width: 970px;
      height: 600px;
      display: flex;
      flex-direction: column;
      background: #faf7f0;
      position: relative;
    }
    .mast {
      background: #0f243e;
      color: #ffffff;
      height: 52px;
      padding: 0 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 4px solid #d9a441;
      flex-shrink: 0;
    }
    .brand { display: flex; align-items: center; gap: 9px; }
    .brand img { width: 28px; height: 28px; border-radius: 6px; border: 1px solid rgba(217,164,65,0.6); }
    .brand-word { font-family: 'Lora', Georgia, serif; font-size: 19px; font-weight: 700; color: #fff; }
    .brand-word span { color: #d9a441; }
    .pill {
      background: #d9a441;
      color: #0f243e;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 5px 12px;
      border-radius: 5px;
      text-transform: uppercase;
    }
  `;
}

// MODULE 1 (970x600): Facing Spread Showcase (Notes Left · Blurt Right)
function htmlModule1({ cfg, logoUri, leftUri, rightUri }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${baseCss()}
    .hero { text-align: center; padding: 14px 32px 10px; }
    .kicker {
      display: inline-block; background: #0f243e; color: #d9a441;
      font-size: 10px; font-weight: 800; letter-spacing: 0.1em; padding: 3px 12px;
      border-radius: 99px; margin-bottom: 6px; text-transform: uppercase;
    }
    .hero h1 { font-family: 'Lora', Georgia, serif; font-size: 27px; line-height: 1.12; color: #0f243e; margin-bottom: 4px; }
    .hero p { font-size: 13px; color: #334155; }
    .book-stage {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px 26px 8px;
      gap: 20px;
    }
    .open-book {
      display: flex;
      background: #0f243e;
      padding: 7px;
      border-radius: 9px;
      box-shadow: 0 14px 30px rgba(15,36,62,0.22);
      position: relative;
    }
    .pg-wrap {
      width: 242px;
      height: 342px;
      background: #ffffff;
      overflow: hidden;
      position: relative;
    }
    .pg-wrap img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
    .spine-shadow {
      width: 10px;
      background: linear-gradient(90deg, #cbd5e1 0%, #64748b 50%, #cbd5e1 100%);
    }
    .pg-tag {
      position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%);
      background: rgba(15,36,62,0.92); color: #d9a441;
      font-size: 9.5px; font-weight: 800; letter-spacing: 0.08em;
      padding: 3px 10px; border-radius: 99px; white-space: nowrap;
      border: 1px solid #d9a441;
    }
    .steps { width: 356px; display: flex; flex-direction: column; gap: 11px; }
    .step {
      background: #ffffff;
      border: 1.5px solid #0f243e;
      border-left: 6px solid #d9a441;
      border-radius: 9px;
      padding: 11px 14px;
      box-shadow: 0 4px 12px rgba(15,36,62,0.06);
    }
    .step-h { display: flex; align-items: center; gap: 9px; margin-bottom: 4px; }
    .snum {
      width: 22px; height: 22px; border-radius: 50%; background: #0f243e; color: #d9a441;
      font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .step-h b { font-size: 14px; color: #0f243e; }
    .step p { font-size: 11.8px; line-height: 1.38; color: #334155; }
    .foot {
      background: #0f243e; color: #ffffff; height: 40px; padding: 0 28px;
      border-top: 3px solid #d9a441;
      display: flex; align-items: center; justify-content: space-between;
      font-size: 11.5px; font-weight: 700;
    }
    .foot span b { color: #d9a441; }
  </style></head><body>
  <div class="canvas">
    <header class="mast">
      <div class="brand"><img src="${logoUri}"><div class="brand-word">History<span>Step</span></div></div>
      <div class="pill">${esc(cfg.paperPill)} &middot; ${esc(cfg.pillTitle || cfg.shortTitle)}</div>
    </header>
    <div class="hero">
      <div class="kicker">STOP HIGHLIGHTING &middot; START REMEMBERING</div>
      <h1>Every Topic Is a Matched 2-Page Facing Blurt Spread</h1>
      <p>${cfg.spreads} facing spreads inside one calm ${cfg.pages}-page A4 paperback &mdash; clear explained notes on the Left, active recall on the Right.</p>
    </div>
    <div class="book-stage">
      <div class="open-book">
        <div class="pg-wrap"><img src="${leftUri}"><div class="pg-tag">LEFT PAGE &middot; NOTES + QR AUDIO</div></div>
        <div class="spine-shadow"></div>
        <div class="pg-wrap"><img src="${rightUri}"><div class="pg-tag">RIGHT PAGE &middot; 8.5mm BLURT SHEET</div></div>
      </div>
      <div class="steps">
        <div class="step">
          <div class="step-h"><span class="snum">1</span><b>Study or Listen (Left Page)</b></div>
          <p>3 core pillars, 9 explained facts with bolded dates &amp; names, <b>&rarr;</b> causal links, Verdict, and 2 offline Going Deeper stretch clues.</p>
        </div>
        <div class="step">
          <div class="step-h"><span class="snum">2</span><b>Cover &amp; Blurt From Memory (Right)</b></div>
          <p>Hide the Left Page and write what you remember on spacious <b>8.5&nbsp;mm ruled lines</b>, then tick your Verdict and write a counter-point.</p>
        </div>
        <div class="step">
          <div class="step-h"><span class="snum">3</span><b>Green-Pen Fix &amp; Track Progress</b></div>
          <p>Uncover immediately, fix gaps in green pen, note weak terms for your Re-Test List, and tick <b>Blurt &middot; Re-test &middot; Ready</b>.</p>
        </div>
      </div>
    </div>
    <footer class="foot">
      <span><b>${cfg.spreads} Facing Spreads</b> &middot; ${cfg.spreads * 9} Explained Facts</span>
      <span><b>Works 100% Offline</b> With Pen &amp; Paper</span>
      <span><b>Studio Audio QR Included</b> On Every Spread</span>
    </footer>
  </div>
  </body></html>`;
}

// MODULE 2 (970x600): Free QR Audio & Interactive Blurt App Showcase
function htmlModule2({ cfg, logoUri, mobileColorUri }) {
  const hubUrl = `https://historystep.co.uk/${cfg.slug}/?recap=1`;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${baseCss()}
    .hero { text-align: center; padding: 11px 30px 6px; }
    .kicker {
      display: inline-block; background: #0f243e; color: #d9a441;
      font-size: 9.5px; font-weight: 800; letter-spacing: 0.1em; padding: 3px 11px;
      border-radius: 99px; margin-bottom: 5px; text-transform: uppercase;
    }
    .hero h1 { font-family: 'Lora', Georgia, serif; font-size: 24px; line-height: 1.12; color: #0f243e; margin-bottom: 2px; }
    .hero p { font-size: 12px; color: #334155; }
    .stage {
      position: relative;
      width: 924px;
      height: 416px;
      margin: 2px auto 0;
    }
    .card {
      position: absolute; width: 274px;
      background: #ffffff; border: 1.5px solid #0f243e; border-radius: 8px;
      padding: 9px 12px; box-shadow: 0 4px 12px rgba(15,36,62,0.07); z-index: 2;
    }
    .cl { left: 0; border-left: 5px solid #d9a441; }
    .cr { right: 0; border-right: 5px solid #d9a441; }
    .ch { display: flex; align-items: center; gap: 7px; margin-bottom: 3px; }
    .num {
      width: 20px; height: 20px; border-radius: 50%; background: #0f243e; color: #d9a441;
      font-size: 11px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .ch b { font-size: 12.2px; color: #0f243e; line-height: 1.15; }
    .card p { font-size: 10.4px; line-height: 1.32; color: #334155; }
    .phone {
      position: absolute; left: 357px; top: 2px; width: 210px; height: 412px;
      background: #0b1220; border-radius: 24px; padding: 14px 8px 11px;
      display: flex; flex-direction: column; align-items: center;
      border: 2px solid #1e293b; box-shadow: 0 14px 28px rgba(15,36,62,0.28); z-index: 1;
    }
    .notch { position: absolute; top: 5.5px; width: 48px; height: 5px; border-radius: 99px; background: #334155; }
    .screen { width: 194px; height: 387px; background: #fff; border-radius: 11px; overflow: hidden; }
    .screen img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
    .homebar { position: absolute; bottom: 4px; width: 58px; height: 3px; border-radius: 99px; background: #64748b; }
    .ov { position: absolute; inset: 0; width: 924px; height: 416px; z-index: 4; pointer-events: none; }
    .foot {
      margin-top: auto; background: #0f243e; color: #ffffff; height: 50px; padding: 0 28px;
      border-top: 3px solid #d9a441;
      display: flex; align-items: center; justify-content: space-between;
    }
    .fl { display: flex; align-items: center; gap: 11px; }
    .fqr { width: 38px; height: 38px; background: #fff; padding: 2px; border-radius: 4px; border: 1.5px solid #d9a441; flex-shrink: 0; }
    .fqr svg { width: 100%; height: 100%; display: block; }
    .ft b { display: block; font-size: 12.2px; color: #d9a441; }
    .ft span { font-size: 10.4px; color: #e2e8f0; }
    .fr { font-size: 11px; font-weight: 800; color: #d9a441; letter-spacing: 0.04em; text-align: right; }
  </style></head><body>
  <div class="canvas">
    <header class="mast">
      <div class="brand"><img src="${logoUri}"><div class="brand-word">History<span>Step</span></div></div>
      <div class="pill">AUDIO INCLUDED &middot; NO APP NEEDED</div>
    </header>
    <div class="hero">
      <div class="kicker">WHAT MAKES THIS BOOK DIFFERENT FROM EVERY OTHER REVISION GUIDE</div>
      <h1>Scan Any Page for 1-Min British Studio Audio &amp; Interactive Blurt</h1>
      <p>Point a phone camera at any Left Page QR code &mdash; instant web audio with no apps to install:</p>
    </div>
    <div class="stage">
      <div class="card cl" style="top: 8px;">
        <div class="ch"><span class="num">1</span><b>Jump to Any Topic Instantly</b></div>
        <p>Switch spreads via the dropdown or filter by <b>${esc(cfg.ktSpan)}</b> in one tap.</p>
      </div>
      <div class="card cl" style="top: 148px;">
        <div class="ch"><span class="num">2</span><b>Synced With Every Spread</b></div>
        <p>All 3 pillars, dates, <b>&rarr;</b> links &amp; Verdict highlight in time with the narrator.</p>
      </div>
      <div class="card cl" style="top: 292px;">
        <div class="ch"><span class="num">3</span><b>1-Min Audio &amp; Speed Control</b></div>
        <p>Tap <b>Play</b> and pick <b>0.9&times;&ndash;1.25&times;</b> speed &mdash; ideal on the bus or before bed.</p>
      </div>

      <div class="phone">
        <div class="notch"></div>
        <div class="screen"><img src="${mobileColorUri}"></div>
        <div class="homebar"></div>
      </div>

      <div class="card cr" style="top: 8px;">
        <div class="ch"><span class="num">4</span><b>Auto-Next &amp; 2-Min Story</b></div>
        <p>Leave <b>Auto-Next ON</b> for hands-free listening, or tap <b>2-Min Story</b> for the full story.</p>
      </div>
      <div class="card cr" style="top: 148px;">
        <div class="ch"><span class="num">5</span><b>Live Captions &amp; Stretch</b></div>
        <p>Follow synced captions word-for-word, or scroll for extra <b>Going Deeper</b> Grade 7&ndash;9 clues.</p>
      </div>
      <div class="card cr" style="top: 292px;">
        <div class="ch"><span class="num">6</span><b>Interactive Blurt Mode</b></div>
        <p>Tap <b>Blurt</b> to hide key facts on screen and recall aloud anywhere &mdash; tap to reveal!</p>
      </div>

      <svg class="ov" viewBox="0 0 924 416" xmlns="http://www.w3.org/2000/svg">
        <!-- 1: screen x=365..559 (w=194), y=16..403 (h=387); yPct=11% -> 58.6 -->
        <line x1="274" y1="59" x2="364" y2="59" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="274" y1="59" x2="364" y2="59" stroke="#0f243e" stroke-width="2.4" stroke-linecap="round"/>
        <polygon points="373,59 360,52 360,66" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <!-- 2: yPct=49% -> 205 -->
        <line x1="274" y1="205" x2="368" y2="205" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="274" y1="205" x2="368" y2="205" stroke="#0f243e" stroke-width="2.4" stroke-linecap="round"/>
        <polygon points="377,205 364,198 364,212" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <!-- 3: Play button yPct=94% -> 379, x=380 -->
        <polyline points="274,348 318,348 318,379 378,379" fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
        <polyline points="274,348 318,348 318,379 378,379" fill="none" stroke="#0f243e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        <polygon points="387,379 374,372 374,386" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <!-- 4: 2-Min Story yPct=6.8% -> 42.3 -->
        <line x1="650" y1="42" x2="549" y2="42" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="650" y1="42" x2="549" y2="42" stroke="#0f243e" stroke-width="2.4" stroke-linecap="round"/>
        <polygon points="541,42 554,35 554,49" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <!-- 5: Live Captions yPct=87% -> 352 -->
        <polyline points="650,205 606,205 606,352 558,352" fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
        <polyline points="650,205 606,205 606,352 558,352" fill="none" stroke="#0f243e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        <polygon points="550,352 563,345 563,359" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>

        <!-- 6: Blurt button route below CC pointing UP cleanly beneath Blurt -->
        <polyline points="650,358 606,358 606,399 459,399 459,393" fill="none" stroke="#fff" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
        <polyline points="650,358 606,358 606,399 459,399 459,393" fill="none" stroke="#0f243e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        <polygon points="459,385 452,396 466,396" fill="#d9a441" stroke="#0f243e" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>
    </div>
    <footer class="foot">
      <div class="fl">
        <div class="fqr">${qrSvg(hubUrl)}</div>
        <div class="ft">
          <b>No App Needed &middot; Instant QR Audio &middot; Works 100% Offline Too</b>
          <span>Also unlocks 2-Min Stories, extra quizzes &amp; instant Mock Review feedback at historystep.co.uk.</span>
        </div>
      </div>
      <div class="fr">100% MUSEUM ARCHIVES<br>PUBLIC DOMAIN PLATES</div>
    </footer>
  </div>
  </body></html>`;
}

// MODULE 3 (970x600): Inside the Exam Toolkit (4 Real Interior Page Snapshots)
function htmlModule3({ cfg, logoUri, cardUris }) {
  const defaultCards = [
    { tag: '120 QUICK-FIRE Qs + KEY', title: 'Quick-Fire Retrieval Quizzes', sub: '1-line & 2-line recall across every Key Topic + Mixed-Topic Challenges + full Answer Key.' },
    { tag: '20 FIGURES + 15 DATES', title: 'Who’s Who & Anchor Dates', sub: 'Exact names, dates, breakthroughs & examiner takeaways built to cover and self-test.' },
    { tag: '52 MARKS + 8 WRITING PAGES', title: 'Full Unseen Practice Paper', sub: 'Authentic 2026+ exam paper with genuine museum sources + 8 pre-labelled ruled exam pages.' },
    { tag: 'LEVEL 4 / GRADE 9 MODELS', title: 'Annotated Worked Answers', sub: 'Calibrated top-band answers showing WHY they score, traps to avoid & live Feedback QR.' },
  ];
  const cards = (cfg.module3Cards || defaultCards).map((c, idx) => ({ ...c, img: cardUris[idx] }));
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${baseCss()}
    .hero { text-align: center; padding: 14px 30px 10px; }
    .hero h1 { font-family: 'Lora', Georgia, serif; font-size: 25px; line-height: 1.12; color: #0f243e; margin-bottom: 4px; }
    .hero p { font-size: 12.8px; color: #334155; }
    .grid {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 14px;
      padding: 6px 26px 14px;
    }
    .pcard {
      background: #ffffff;
      border: 1.5px solid #0f243e;
      border-top: 4px solid #d9a441;
      border-radius: 9px;
      padding: 9px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 6px 16px rgba(15,36,62,0.08);
    }
    .shot {
      height: 282px;
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      overflow: hidden;
      background: #f8fafc;
      margin-bottom: 9px;
    }
    .shot img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
    .tag {
      display: inline-block; align-self: flex-start;
      background: #0f243e; color: #d9a441;
      font-size: 8.5px; font-weight: 800; letter-spacing: 0.06em;
      padding: 2.5px 7px; border-radius: 4px; margin-bottom: 5px;
    }
    .pcard h3 { font-family: 'Lora', Georgia, serif; font-size: 13.5px; color: #0f243e; margin-bottom: 3px; line-height: 1.15; }
    .pcard p { font-size: 10.3px; line-height: 1.32; color: #334155; }
    .foot {
      background: #0f243e; color: #ffffff; height: 38px; padding: 0 28px;
      border-top: 3px solid #d9a441;
      display: flex; align-items: center; justify-content: space-between;
      font-size: 11.5px; font-weight: 700;
    }
    .foot b { color: #d9a441; }
  </style></head><body>
  <div class="canvas">
    <header class="mast">
      <div class="brand"><img src="${logoUri}"><div class="brand-word">History<span>Step</span></div></div>
      <div class="pill">REAL INTERIOR PAGES &middot; ${cfg.pages} PAGES (A4)</div>
    </header>
    <div class="hero">
      <h1>${esc(cfg.module3Headline || 'More Than Notes: Quizzes, Who’s Who, Unseen Mock & Grade 9 Models')}</h1>
      <p>Everything needed for ${esc(cfg.shortTitle)} (${esc(cfg.ktSpan)}) inside one structured, non-overwhelming workbook:</p>
    </div>
    <div class="grid">
      ${cards
        .map(
          (c) => `
      <div class="pcard">
        <div class="shot"><img src="${c.img}"></div>
        <span class="tag">${c.tag}</span>
        <h3>${c.title}</h3>
        <p>${c.sub}</p>
      </div>`,
        )
        .join('')}
    </div>
    <footer class="foot">
      <span>Aligned to <b>Pearson Edexcel GCSE (9–1) 2026+</b></span>
      <span>Includes <b>Blurt &middot; Re-test &middot; Ready</b> Mastery Tracker &amp; 25-Row Re-Test List</span>
    </footer>
  </div>
  </body></html>`;
}

// MODULE 4 (970x600): Why HistoryStep + Complete Edexcel Series
function htmlModule4({ cfg, logoUri, coverUri, otherCoverUri }) {
  const rows = [
    ['Matched 2-page Notes Left / Blank Blurt Right spreads', true, false],
    ['1-Min British Studio Audio QR included on every topic (no app needed)', true, false],
    ['Interactive mobile Hide & Blurt mode + live captions', true, false],
    ['120 Quick-Fire Quiz questions + complete Answer Key', true, 'Partial'],
    [cfg.mockFeatureRow || 'Full Unseen Practice Paper + 8 ruled exam writing pages', true, 'Sold separately'],
    [cfg.modelFeatureRow || 'Annotated Level 4 / Grade 9 models + instant Mock Feedback QR', true, 'Models only'],
    [cfg.archiveFeatureRow || '100% genuine museum & historical archives', true, 'Varies'],
  ];
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${baseCss()}
    .body {
      flex: 1;
      display: grid;
      grid-template-columns: 1.48fr 1fr;
      gap: 20px;
      padding: 18px 26px 16px;
      align-items: stretch;
    }
    .col-left, .col-right {
      background: #ffffff;
      border: 1.5px solid #0f243e;
      border-top: 5px solid #d9a441;
      border-radius: 10px;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 6px 16px rgba(15,36,62,0.07);
    }
    h2 { font-family: 'Lora', Georgia, serif; font-size: 20px; color: #0f243e; margin-bottom: 4px; line-height: 1.15; }
    .sub { font-size: 11.5px; color: #475569; margin-bottom: 12px; }
    table { width: 100%; border-collapse: collapse; flex: 1; }
    th {
      font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em;
      padding: 8px 6px; border-bottom: 2px solid #0f243e; text-align: left;
      background: #f8fafc; color: #0f243e;
    }
    th.c, td.c { text-align: center; width: 92px; }
    td {
      font-size: 11.4px; line-height: 1.28; padding: 9px 6px;
      border-bottom: 1px solid #e2e8f0; color: #1e293b; vertical-align: middle;
    }
    tr:last-child td { border-bottom: none; }
    td.hs-col { background: #fdfaf2; font-weight: 800; color: #0f243e; }
    .chk-yes {
      display: inline-flex; align-items: center; justify-content: center;
      width: 22px; height: 22px; border-radius: 50%;
      background: #0f243e; color: #d9a441; font-size: 13px; font-weight: 800;
    }
    .chk-no { color: #94a3b8; font-weight: 700; font-size: 14px; }
    .chk-txt { font-size: 9.8px; color: #64748b; font-weight: 600; }

    .series-covers {
      display: grid; grid-template-columns: 1fr 1fr; gap: 14px;
      margin: 4px 0 12px;
    }
    .scard { text-align: center; }
    .simg {
      height: 228px; border: 1.5px solid #0f243e; border-radius: 5px;
      overflow: hidden; box-shadow: 0 8px 18px rgba(15,36,62,0.18);
      margin-bottom: 7px; background: #fff;
    }
    .simg img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .scard b { display: block; font-size: 11.5px; color: #0f243e; line-height: 1.2; }
    .scard span { display: block; font-size: 9.8px; color: #475569; margin-top: 2px; }
    .series-note {
      margin-top: auto;
      background: #0f243e; color: #ffffff;
      border-radius: 7px; padding: 10px 12px;
      border-left: 4px solid #d9a441;
      font-size: 11px; line-height: 1.38;
    }
    .series-note b { color: #d9a441; }
    .foot {
      background: #0f243e; color: #ffffff; height: 38px; padding: 0 28px;
      border-top: 3px solid #d9a441;
      display: flex; align-items: center; justify-content: space-between;
      font-size: 11px; color: #cbd5e1;
    }
    .foot b { color: #d9a441; }
  </style></head><body>
  <div class="canvas">
    <header class="mast">
      <div class="brand"><img src="${logoUri}"><div class="brand-word">History<span>Step</span></div></div>
      <div class="pill">THE COMPLETE GCSE REVISION SERIES</div>
    </header>
    <div class="body">
      <div class="col-left">
        <h2>Why Students &amp; Parents Choose HistoryStep</h2>
        <div class="sub">Active recall + audio + exam practice in one book — instead of buying 3 separate guides.</div>
        <table>
          <thead>
            <tr><th>Revision Feature</th><th class="c">HistoryStep</th><th class="c">Typical Guide</th></tr>
          </thead>
          <tbody>
            ${rows
              .map(
                ([label, hs, typ]) => `
              <tr>
                <td>${label}</td>
                <td class="c hs-col"><span class="chk-yes">&#x2713;</span></td>
                <td class="c">${typ === false ? '<span class="chk-no">&times;</span>' : `<span class="chk-txt">${typ}</span>`}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div class="col-right">
        <h2>Collect Your Edexcel Papers</h2>
        <div class="sub">Matched A4 design, Blurt spreads &amp; companion audio across your GCSE History course:</div>
        <div class="series-covers">
          <div class="scard">
            <div class="simg"><img src="${coverUri}"></div>
            <b>${esc(cfg.shortTitle)}</b>
            <span>${cfg.pages}p &middot; ${cfg.spreads} Spreads &middot; This Book</span>
          </div>
          <div class="scard">
            <div class="simg"><img src="${otherCoverUri}"></div>
            <b>${esc(cfg.otherTitle)}</b>
            <span>${esc(cfg.otherMeta)}</span>
          </div>
        </div>
        <div class="series-note">
          ${cfg.seriesNote || '<b>Explore the HistoryStep Edexcel GCSE Series:</b> Available in Paperback &amp; Kindle across core Edexcel (1HI0) options including Medicine Through Time (P1), Early Elizabethan England (P2B), The Cold War (P2P), Weimar &amp; Nazi Germany (P3), and a growing Edexcel range at historystep.co.uk.'}
        </div>
      </div>
    </div>
    <footer class="foot">
      <span>Independent study guide aligned to <b>Pearson Edexcel GCSE (9–1) History</b> (not endorsed by Pearson/Edexcel).</span>
      <span><b>historystep.co.uk</b></span>
    </footer>
  </div>
  </body></html>`;
}

function htmlAqaModule1({ cfg, logoUri, leftUri, rightUri }) {
  const c1 = cfg.accentPrimary;
  const c2 = cfg.accentGold;
  const bg = cfg.accentCream;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${fontFacesCss()}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 970px; height: 600px; overflow: hidden; font-family: 'Inter', sans-serif; background: ${bg}; color: ${c1}; }
    .canvas { width: 970px; height: 600px; display: flex; flex-direction: column; }
    .mast { background: ${c1}; color: #fff; height: 52px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 4px solid ${c2}; }
    .brand { display: flex; align-items: center; gap: 9px; }
    .brand img { width: 28px; height: 28px; border-radius: 6px; border: 1px solid ${c2}; }
    .brand-word { font-family: 'Lora', serif; font-size: 19px; font-weight: 700; }
    .brand-word span { color: ${c2}; }
    .pill { background: #4a154b; color: #fde68a; border: 1.5px solid ${c2}; font-size: 10.5px; font-weight: 800; letter-spacing: 0.06em; padding: 5px 12px; border-radius: 5px; }
    .hero { text-align: center; padding: 14px 30px 10px; }
    .kicker { display: inline-block; background: ${c1}; color: #fde68a; font-size: 9.8px; font-weight: 800; letter-spacing: 0.09em; padding: 3px 12px; border-radius: 99px; margin-bottom: 6px; }
    .hero h1 { font-family: 'Lora', serif; font-size: 25px; line-height: 1.12; color: ${c1}; margin-bottom: 4px; }
    .hero p { font-size: 12.6px; color: #334155; }
    .book-stage { flex: 1; display: flex; align-items: center; justify-content: center; gap: 20px; padding: 4px 26px 8px; }
    .open-book { display: flex; background: ${c1}; padding: 7px; border-radius: 9px; box-shadow: 0 14px 30px rgba(0,0,0,0.22); }
    .pg-wrap { width: 242px; height: 342px; background: #fff; overflow: hidden; position: relative; }
    .pg-wrap img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
    .spine { width: 10px; background: linear-gradient(90deg, #cbd5e1, #64748b, #cbd5e1); }
    .pg-tag { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); background: ${c1}; color: #fde68a; font-size: 9.2px; font-weight: 800; padding: 3px 10px; border-radius: 99px; white-space: nowrap; border: 1px solid ${c2}; }
    .steps { width: 356px; display: flex; flex-direction: column; gap: 11px; }
    .step { background: #fff; border: 1.5px solid ${c1}; border-left: 6px solid ${c2}; border-radius: 9px; padding: 12px 14px; }
    .sh { display: flex; align-items: center; gap: 9px; margin-bottom: 4px; }
    .sn { width: 22px; height: 22px; border-radius: 50%; background: ${c1}; color: #fde68a; font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .sh b { font-size: 13.5px; color: ${c1}; }
    .step p { font-size: 11.4px; line-height: 1.38; color: #334155; }
    .foot { background: ${c1}; color: #fff; height: 40px; padding: 0 28px; border-top: 3px solid ${c2}; display: flex; align-items: center; justify-content: space-between; font-size: 11.2px; font-weight: 700; }
    .foot b { color: ${c2}; }
  </style></head><body><div class="canvas">
    <header class="mast"><div class="brand"><img src="${logoUri}"><div class="brand-word">History<span>Step</span></div></div><div class="pill">${esc(cfg.paperPill)}</div></header>
    <div class="hero"><div class="kicker">BEAT THE TOUR-GUIDE TRAP &middot; 16 MARKS &middot; 0 SPaG</div><h1>${esc(cfg.module1Headline)}</h1><p>${esc(cfg.module1Sub)}</p></div>
    <div class="book-stage">
      <div class="open-book">
        <div class="pg-wrap"><img src="${leftUri}"><div class="pg-tag">LEFT &middot; KNOWLEDGE + QR</div></div>
        <div class="spine"></div>
        <div class="pg-wrap"><img src="${rightUri}"><div class="pg-tag">RIGHT &middot; 8.5mm BLURT</div></div>
      </div>
      <div class="steps">
        <div class="step"><div class="sh"><span class="sn">1</span><b>All 7 AQA Criteria Explained</b></div><p>Location, Function, Structure, Design, Key People, Culture/Fashions &amp; Wider Events — zero skipped strands.</p></div>
        <div class="step"><div class="sh"><span class="sn">2</span><b>Cover &amp; Blurt on 8.5 mm Lines</b></div><p>Recall concrete site details on the Left column and explain <b>&ldquo;so what?&rdquo;</b> wider context on the Right.</p></div>
        <div class="step"><div class="sh"><span class="sn">3</span><b>Green-Pen Fix + 2-Min Parent Guide</b></div><p>Fix gaps immediately, park weak dates on your Re-Test List, and use the Parent Guide upfront.</p></div>
      </div>
    </div>
    <footer class="foot"><span><b>FOR 2027 EXAMS</b> &middot; ${esc(cfg.shortTitle)}</span><span><b>60 Pages &middot; A4 Monochrome</b></span><span><b>16 Marks &middot; 0 SPaG</b></span></footer>
  </div></body></html>`;
}

function htmlAqaModule2({ cfg, logoUri, mapUris }) {
  const c1 = cfg.accentPrimary;
  const c2 = cfg.accentGold;
  const bg = cfg.accentCream;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${fontFacesCss()}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 970px; height: 600px; overflow: hidden; font-family: 'Inter', sans-serif; background: ${bg}; color: ${c1}; }
    .canvas { width: 970px; height: 600px; display: flex; flex-direction: column; }
    .mast { background: ${c1}; color: #fff; height: 52px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 4px solid ${c2}; }
    .brand { display: flex; align-items: center; gap: 9px; }
    .brand img { width: 28px; height: 28px; border-radius: 6px; border: 1px solid ${c2}; }
    .brand-word { font-family: 'Lora', serif; font-size: 19px; font-weight: 700; }
    .brand-word span { color: ${c2}; }
    .pill { background: ${c2}; color: ${c1}; font-size: 10.5px; font-weight: 800; letter-spacing: 0.06em; padding: 5px 12px; border-radius: 5px; }
    .hero { text-align: center; padding: 14px 30px 8px; }
    .hero h1 { font-family: 'Lora', serif; font-size: 24.5px; color: ${c1}; margin-bottom: 3px; }
    .hero p { font-size: 12.2px; color: #334155; }
    .maps { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; padding: 8px 28px 12px; }
    .mcard { background: #fff; border: 1.5px solid ${c1}; border-top: 4px solid ${c2}; border-radius: 9px; padding: 9px; display: flex; flex-direction: column; box-shadow: 0 6px 16px rgba(0,0,0,0.08); }
    .mshot { height: 325px; border: 1px solid #cbd5e1; border-radius: 5px; overflow: hidden; margin-bottom: 8px; }
    .mshot img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
    .mcard b { font-family: 'Lora', serif; font-size: 13.5px; color: ${c1}; margin-bottom: 2px; }
    .mcard span { font-size: 10.5px; color: #475569; line-height: 1.3; }
    .foot { background: ${c1}; color: #fff; height: 54px; padding: 0 28px; border-top: 3px solid ${c2}; display: flex; align-items: center; justify-content: space-between; }
    .fl { display: flex; align-items: center; gap: 12px; }
    .fqr { width: 42px; height: 42px; background: #fff; padding: 2px; border-radius: 4px; border: 1.5px solid ${c2}; flex-shrink: 0; }
    .fqr svg { width: 100%; height: 100%; display: block; }
    .ft b { display: block; font-size: 12.2px; color: ${c2}; }
    .ft span { font-size: 10.5px; color: #e2e8f0; }
  </style></head><body><div class="canvas">
    <header class="mast"><div class="brand"><img src="${logoUri}"><div class="brand-word">History<span>Step</span></div></div><div class="pill">3 TACTICAL MAPS + FREE STUDIO AUDIO</div></header>
    <div class="hero"><h1>Natural Earth Phase Maps Paired With Free Studio Audio</h1><p>Original monochrome cartography facing 8.5 mm hotspot blurt sheets — plus clickable colour audio maps online.</p></div>
    <div class="maps">
      <div class="mcard"><div class="mshot"><img src="${mapUris[0]}"></div><b>Phase 1 Tactical Map</b><span>Opening moves, coastal bases &amp; geographic bottlenecks.</span></div>
      <div class="mcard"><div class="mshot"><img src="${mapUris[1]}"></div><b>Phase 2 Tactical Map</b><span>Core turning-point ground, key formations &amp; terrain traps.</span></div>
      <div class="mcard"><div class="mshot"><img src="${mapUris[2]}"></div><b>Phase 3 Tactical Map</b><span>Decisive breakthrough, aftermath &amp; political fallout.</span></div>
    </div>
    <footer class="foot">
      <div class="fl"><div class="fqr">${qrSvg(cfg.studioUrl)}</div><div class="ft"><b>${esc(cfg.voiceLine)}</b><span>No app needed &middot; instant QR audio &middot; works 100% offline with pen &amp; paper too.</span></div></div>
      <div style="font-size:10.5px;font-weight:800;color:${c2};">ORIGINAL CARTOGRAPHY<br>MUSEUM ARCHIVE PLATES</div>
    </footer>
  </div></body></html>`;
}

function htmlAqaModule3({ cfg, logoUri, cardUris }) {
  const c1 = cfg.accentPrimary;
  const c2 = cfg.accentGold;
  const bg = cfg.accentCream;
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${fontFacesCss()}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 970px; height: 600px; overflow: hidden; font-family: 'Inter', sans-serif; background: ${bg}; color: ${c1}; }
    .canvas { width: 970px; height: 600px; display: flex; flex-direction: column; }
    .mast { background: ${c1}; color: #fff; height: 52px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 4px solid ${c2}; }
    .brand { display: flex; align-items: center; gap: 9px; }
    .brand img { width: 28px; height: 28px; border-radius: 6px; border: 1px solid ${c2}; }
    .brand-word { font-family: 'Lora', serif; font-size: 19px; font-weight: 700; }
    .brand-word span { color: ${c2}; }
    .pill { background: ${c2}; color: ${c1}; font-size: 10.5px; font-weight: 800; letter-spacing: 0.06em; padding: 5px 12px; border-radius: 5px; }
    .hero { text-align: center; padding: 14px 30px 10px; }
    .hero h1 { font-family: 'Lora', serif; font-size: 24px; color: ${c1}; margin-bottom: 4px; }
    .hero p { font-size: 12.2px; color: #334155; }
    .grid { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; padding: 6px 26px 14px; }
    .pcard { background: #fff; border: 1.5px solid ${c1}; border-top: 4px solid ${c2}; border-radius: 9px; padding: 9px; display: flex; flex-direction: column; }
    .shot { height: 282px; border: 1px solid #cbd5e1; border-radius: 5px; overflow: hidden; margin-bottom: 9px; }
    .shot img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
    .tag { align-self: flex-start; background: ${c1}; color: #fde68a; font-size: 8.5px; font-weight: 800; padding: 2.5px 7px; border-radius: 4px; margin-bottom: 5px; }
    .pcard h3 { font-family: 'Lora', serif; font-size: 13.5px; color: ${c1}; margin-bottom: 3px; }
    .pcard p { font-size: 10.2px; line-height: 1.32; color: #334155; }
    .foot { background: ${c1}; color: #fff; height: 38px; padding: 0 28px; border-top: 3px solid ${c2}; display: flex; align-items: center; justify-content: space-between; font-size: 11.2px; font-weight: 700; }
    .foot b { color: ${c2}; }
  </style></head><body><div class="canvas">
    <header class="mast"><div class="brand"><img src="${logoUri}"><div class="brand-word">History<span>Step</span></div></div><div class="pill">REAL INTERIOR PAGES &middot; 60 PAGES (A4)</div></header>
    <div class="hero"><h1>${esc(cfg.module3Headline)}</h1><p>Calibrated strictly to AQA 8145/2B Q4 (AO1:8 / AO2:8 &middot; 0 SPaG &middot; 350–435w Grade 9 envelope).</p></div>
    <div class="grid">${cfg.module3Cards.map((c, idx) => `<div class="pcard"><div class="shot"><img src="${cardUris[idx]}"></div><span class="tag">${esc(c.tag)}</span><h3>${esc(c.title)}</h3><p>${esc(c.sub)}</p></div>`).join('')}</div>
    <footer class="foot"><span>Aligned to <b>${esc(cfg.boardLine)}</b></span><span>Includes <b>Night-Before 18 Killer Facts</b> &amp; 24-Minute Clock</span></footer>
  </div></body></html>`;
}

function htmlAqaModule4({ cfg, logoUri, coverUri, otherCoverUri }) {
  const c1 = cfg.accentPrimary;
  const c2 = cfg.accentGold;
  const bg = cfg.accentCream;
  const rows = [
    ['Dedicated exclusively to the 2027 AQA site (zero filler)', true, false],
    ['All 7 AQA Criteria as Notes Left / 8.5 mm Blurt Right', true, false],
    ['3 Natural Earth tactical maps + hotspot blurt sheets', true, false],
    ['Free British Studio Audio Guide QR (no app needed)', true, false],
    ['60 Rapid-Recall Quiz Qs + bolded Answer Key', true, 'Partial'],
    ['6 Grade 9 Q4 essays (350–435w, 0 SPaG) + 6 writing pages', true, false],
    ['100% verified PD / CC0 museum plates & original maps', true, 'Varies'],
  ];
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>
    ${fontFacesCss()}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 970px; height: 600px; overflow: hidden; font-family: 'Inter', sans-serif; background: ${bg}; color: ${c1}; }
    .canvas { width: 970px; height: 600px; display: flex; flex-direction: column; }
    .mast { background: ${c1}; color: #fff; height: 52px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 4px solid ${c2}; }
    .brand { display: flex; align-items: center; gap: 9px; }
    .brand img { width: 28px; height: 28px; border-radius: 6px; border: 1px solid ${c2}; }
    .brand-word { font-family: 'Lora', serif; font-size: 19px; font-weight: 700; }
    .brand-word span { color: ${c2}; }
    .pill { background: #4a154b; color: #fde68a; border: 1.5px solid ${c2}; font-size: 10.5px; font-weight: 800; padding: 5px 12px; border-radius: 5px; }
    .body { flex: 1; display: grid; grid-template-columns: 1.48fr 1fr; gap: 20px; padding: 18px 26px 16px; }
    .col { background: #fff; border: 1.5px solid ${c1}; border-top: 5px solid ${c2}; border-radius: 10px; padding: 15px 18px; display: flex; flex-direction: column; }
    h2 { font-family: 'Lora', serif; font-size: 19.5px; color: ${c1}; margin-bottom: 4px; }
    .sub { font-size: 11.2px; color: #475569; margin-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; flex: 1; }
    th { font-size: 9.8px; font-weight: 800; text-transform: uppercase; padding: 7px 6px; border-bottom: 2px solid ${c1}; text-align: left; background: #f8fafc; }
    th.c, td.c { text-align: center; width: 88px; }
    td { font-size: 11.1px; padding: 8px 6px; border-bottom: 1px solid #e2e8f0; color: #1e293b; }
    tr:last-child td { border-bottom: none; }
    .yes { display: inline-flex; align-items: center; justify-content: center; width: 21px; height: 21px; border-radius: 50%; background: ${c1}; color: ${c2}; font-size: 12px; font-weight: 800; }
    .no { color: #94a3b8; font-weight: 700; font-size: 14px; }
    .txt { font-size: 9.6px; color: #64748b; font-weight: 600; }
    .sc { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 4px 0 12px; }
    .simg { height: 228px; border: 1.5px solid ${c1}; border-radius: 5px; overflow: hidden; margin-bottom: 7px; }
    .simg img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .scard { text-align: center; }
    .scard b { display: block; font-size: 11.2px; color: ${c1}; }
    .scard span { display: block; font-size: 9.6px; color: #475569; margin-top: 2px; }
    .snote { margin-top: auto; background: ${c1}; color: #fff; border-radius: 7px; padding: 10px 12px; border-left: 4px solid ${c2}; font-size: 10.6px; line-height: 1.38; }
    .snote b { color: ${c2}; }
    .foot { background: ${c1}; color: #cbd5e1; height: 38px; padding: 0 28px; border-top: 3px solid ${c2}; display: flex; align-items: center; justify-content: space-between; font-size: 10.8px; }
    .foot b { color: ${c2}; }
  </style></head><body><div class="canvas">
    <header class="mast"><div class="brand"><img src="${logoUri}"><div class="brand-word">History<span>Step</span></div></div><div class="pill">FOR 2027 EXAMS &middot; AQA 8145/2B</div></header>
    <div class="body">
      <div class="col">
        <h2>Why Students &amp; Parents Choose HistoryStep</h2>
        <div class="sub">Everything needed for the 10%-of-GCSE 16-mark essay in one calm book.</div>
        <table>
          <thead><tr><th>2027 Historic Environment Feature</th><th class="c">HistoryStep</th><th class="c">Typical Guide</th></tr></thead>
          <tbody>${rows.map(([l, , t]) => `<tr><td>${l}</td><td class="c"><span class="yes">&#x2713;</span></td><td class="c">${t === false ? '<span class="no">&times;</span>' : `<span class="txt">${t}</span>`}</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <div class="col">
        <h2>2027 AQA Paper 2B Editions</h2>
        <div class="sub">Separate dedicated editions — never buy the wrong site!</div>
        <div class="sc">
          <div class="scard"><div class="simg"><img src="${coverUri}"></div><b>${esc(cfg.shortTitle)}</b><span>This Book &middot; 60p</span></div>
          <div class="scard"><div class="simg"><img src="${otherCoverUri}"></div><b>${esc(cfg.otherTitle)}</b><span>${esc(cfg.otherMeta)}</span></div>
        </div>
        <div class="snote"><b>Independent &amp; Exam-Ready:</b> Crisp A4 black-and-white interior with authentic 8.5 mm writing lines, zero clutter, and free QR Studio audio.</div>
      </div>
    </div>
    <footer class="foot"><span>${esc(cfg.nonEndorse)}</span><span><b>historystep.co.uk</b></span></footer>
  </div></body></html>`;
}

async function buildUnitAPlus(unitId) {
  const cfg = UNITS[unitId];
  if (!cfg) throw new Error(`Unsupported unit: ${unitId}`);

  const outDir = path.join(DEFAULT_OUT_BASE, unitId, 'a_plus');
  const localDir = path.join(ROOT, 'temp_backups', `kdp_aplus_${unitId}`);
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(localDir, { recursive: true });

  const logoUri = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, 'public', 'icon-512.svg')).toString('base64')}`;
  const leftUri = await toDataUri(path.join(cfg.previewDir, cfg.shots.leftSpread), 700);
  const rightUri = await toDataUri(path.join(cfg.previewDir, cfg.shots.rightSpread), 700);
  const cardFiles = cfg.shots.card1
    ? [cfg.shots.card1, cfg.shots.card2, cfg.shots.card3, cfg.shots.card4]
    : [cfg.shots.quiz, cfg.shots.whosWho, cfg.shots.mock, cfg.shots.model];
  const cardUris = [];
  for (const f of cardFiles) {
    cardUris.push(await toDataUri(path.join(cfg.previewDir, f), 600));
  }
  const coverUri = await toDataUri(path.join(cfg.previewDir, cfg.shots.cover), 600);
  const otherCoverUri = await toDataUri(path.join(cfg.otherPreviewDir, 'cover_front.png'), 600);

  let modules;
  if (cfg.isAqaSite) {
    const mapUris = [];
    for (const mf of [cfg.shots.map1, cfg.shots.map2, cfg.shots.map3]) {
      mapUris.push(await toDataUri(path.join(cfg.previewDir, mf), 700));
    }
    modules = [
      { file: '01_aplus_facing_spread_970x600.png', html: htmlAqaModule1({ cfg, logoUri, leftUri, rightUri }) },
      { file: '02_aplus_maps_audio_970x600.png', html: htmlAqaModule2({ cfg, logoUri, mapUris }) },
      { file: '03_aplus_inside_pages_970x600.png', html: htmlAqaModule3({ cfg, logoUri, cardUris }) },
      { file: '04_aplus_comparison_series_970x600.png', html: htmlAqaModule4({ cfg, logoUri, coverUri, otherCoverUri }) },
    ];
  } else {
    const mobileColorUri = await toDataUri(path.join(ROOT, 'scripts', 'assets', 'kdp', `mobile_recap_${unitId}.png`), 700);
    modules = [
      { file: '01_aplus_facing_spread_970x600.png', html: htmlModule1({ cfg, logoUri, leftUri, rightUri }) },
      { file: '02_aplus_qr_audio_app_970x600.png', html: htmlModule2({ cfg, logoUri, mobileColorUri }) },
      { file: '03_aplus_inside_pages_970x600.png', html: htmlModule3({ cfg, logoUri, cardUris }) },
      { file: '04_aplus_comparison_series_970x600.png', html: htmlModule4({ cfg, logoUri, coverUri, otherCoverUri }) },
    ];
  }

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const renderedBuffers = [];
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 970, height: 600, deviceScaleFactor: 2 });
    for (const m of modules) {
      const htmlPath = path.join(localDir, m.file.replace('.png', '.html'));
      fs.writeFileSync(htmlPath, m.html, 'utf8');
      await page.goto(`file:///${htmlPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
      await page.evaluate(() => document.fonts.ready);
      const raw = await page.screenshot({ fullPage: false });
      // Resize to exact Amazon KDP A+ 970x600 crisp PNG
      const exact = await sharp(raw).resize(970, 600, { kernel: sharp.kernel.lanczos3 }).png({ compressionLevel: 9 }).toBuffer();
      fs.writeFileSync(path.join(localDir, m.file), exact);
      fs.writeFileSync(path.join(outDir, m.file), exact);
      renderedBuffers.push(exact);
      console.log(`[A+] Wrote ${m.file} (970x600, ${(exact.length / 1024).toFixed(0)} KB)`);
    }
    await page.close();
  } finally {
    await browser.close();
  }

  // Stitch a realistic Amazon "From the Publisher" vertical preview mockup (970px wide)
  const gap = 24;
  const headerH = 54;
  const totalH = headerH + renderedBuffers.length * 600 + (renderedBuffers.length - 1) * gap + 24;
  const headerSvg = Buffer.from(
    `<svg width="970" height="${headerH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="970" height="${headerH}" fill="#ffffff"/>
      <text x="16" y="34" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#0f1111">From the Publisher</text>
      <line x1="0" y1="${headerH - 1}" x2="970" y2="${headerH - 1}" stroke="#e7e7e7" stroke-width="1"/>
    </svg>`,
  );
  const composites = [{ input: headerSvg, left: 0, top: 0 }];
  renderedBuffers.forEach((buf, idx) => {
    composites.push({ input: buf, left: 0, top: headerH + 12 + idx * (600 + gap) });
  });
  const stitched = await sharp({
    create: { width: 970, height: totalH, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .composite(composites)
    .png({ compressionLevel: 9 })
    .toBuffer();

  fs.writeFileSync(path.join(localDir, 'amazon_aplus_full_preview.png'), stitched);
  fs.writeFileSync(path.join(outDir, 'amazon_aplus_full_preview.png'), stitched);

  // Write ready-to-paste Amazon KDP A+ Upload Guide + SEO Image Keywords
  const guide = `# Amazon KDP A+ Content Upload Guide — ${cfg.shortTitle}

> **Ready-to-upload files in this folder:** 4 exact \`970 × 600 px\` PNG modules (zero cropping, zero rejection).
> **Where to upload in KDP:** Log into KDP → **Marketing** tab → **A+ Content** → **Manage A+ Content** → **Start creating A+ Content** (select **Amazon.co.uk**).

---

## Step-by-Step Upload (Takes 3 Minutes Once Your Book Goes Live)

Click **Add Module** → choose **Standard Image Header With Text** (uses \`970 × 600 px\` image; leave the optional text boxes blank because all typography is already crisply designed inside each graphic!) **four times** in this exact order:

| Slot | Upload File | Exact Image Keywords (Alt-Text, max 100 chars) |
| :---: | :--- | :--- |
| **Module 1** | \`${modules[0].file}\` | \`${cfg.altPrefix} facing notes and blank blurt spread\` |
| **Module 2** | \`${modules[1].file}\` | \`${cfg.module2Alt || 'QR 1-minute British Studio audio and interactive Hide and Blurt companion'}\` |
| **Module 3** | \`${modules[2].file}\` | \`${cfg.module3Alt || "120 GCSE History quiz questions, Who's Who, unseen mock paper and Grade 9 models"}\` |
| **Module 4** | \`${modules[3].file}\` | \`${cfg.module4Alt || 'HistoryStep GCSE Edexcel History revision series comparison chart'}\` |

1. Click **Next: Apply ASINs** → paste your book's **ASIN** (shown on your KDP Bookshelf as soon as it changes from *In review* to *Live*).
2. Click **Next: Review & Submit** → **Submit for approval** (Amazon normally approves A+ Content within 2–5 working days).
3. Bonus: You can also drop these exact 4 PNGs straight into **Facebook, Instagram Carousel, and YouTube Community** posts!
`;
  fs.writeFileSync(path.join(outDir, 'A_PLUS_UPLOAD_GUIDE.md'), guide, 'utf8');
  console.log(`[A+] ✅ Complete pack exported to ${outDir}`);
}

const argUnit = process.argv.find((a) => a.startsWith('--unit='))?.split('=')[1];
if (argUnit) {
  await buildUnitAPlus(argUnit);
} else {
  await buildUnitAPlus('edexcel_medicine');
  await buildUnitAPlus('weimar_nazi_germany');
}
