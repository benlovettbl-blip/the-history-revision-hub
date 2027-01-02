#!/usr/bin/env node
/**
 * scripts/audit_kdp_colour_vision.mjs
 *
 * Independent multi-book external AI visual & editorial proofreader for HistoryStep
 * KDP Full-Colour Visual Revision Guide & Active Recall Books (Theme C, 8.5×11 in).
 *
 * Supports all 4 flagship Theme C guides via `--unit=` (or `--unit=all`):
 *   - weimar_nazi_germany (92p v3, Paper 3 1HI0/31)
 *   - cme_new             (86p v14, Paper 2P 1HI0/P5)
 *   - gcse_cold_war       (86p v7, Paper 2P 1HI0/P4)
 *   - edexcel_medicine    (128p v10, Paper 1 1HI0/11)
 *
 * Defaults to 50%-off **Async Batch API** (`models/gemini-4-neon:batchGenerateContent`,
 * $1.50 / 1M uncached input, $0.075 / 1M cached input, $7.50 / 1M output incl. thinking).
 * Resumable via `--state-file` so already-submitted batch jobs are NEVER double-submitted.
 * Also supports `--tier=flex` and `--tier=standard` (never silently upgrades tier).
 *
 * Usage:
 *   node scripts/audit_kdp_colour_vision.mjs --unit=all --tier=batch --fresh
 *   node scripts/audit_kdp_colour_vision.mjs \
 *     --unit=weimar_nazi_germany --tier=batch --fresh \
 *     --pages="7,12,80" [--include-cover] \
 *     --out="audits/kdp_prelaunch_qa/weimar_colour_92p_v3_vision_recheck.md"
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const UNIT_ORDER = ['weimar_nazi_germany', 'cme_new', 'gcse_cold_war', 'edexcel_medicine', 'eee'];
const MAX_CHUNK_REQUESTS = 10;
const MAX_CHUNK_BYTES = 12 * 1024 * 1024; // 12 MB safety cap (under 20 MB inline limit)
const POLL_INTERVAL_MS = 20_000;
const MAX_POLLS = 270; // 90 minutes

const PRICING_PER_1M = {
  batch: { input: 1.50, cached: 0.075, output: 7.50 },
  flex: { input: 1.50, cached: 0.075, output: 7.50 },
  standard: { input: 3.00, cached: 0.15, output: 15.00 },
};

const BOOK_SPECS = {
  weimar_nazi_germany: {
    reportTitle: 'Weimar & Nazi Germany 96p v4 Full-Colour Visual Revision Guide — Gemini 4 Neon Batch Vision Proofread',
    role: 'senior Edexcel GCSE History Paper 3 (Option 31: Weimar & Nazi Germany, 1918–39, 1HI0/31, 2026+ Issue 6) examiner',
    defaultDir: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_weimar_nazi_germany'),
    defaultCover: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_weimar_nazi_germany', 'kdp_wrap_cover.png'),
    aplusDir: 'G:\\My Drive\\HistoryStep Exports\\kdp\\weimar_colour_96p_v4\\aplus',
    targetedPages: [2,12,17,23,28,29,31,32,34,35,40,48,52,64,68,69,93,94],
    defaultOut: path.join(ROOT, 'audits', 'kdp_prelaunch_qa', 'weimar_colour_96p_v4_vision_audit.md'),
    totalPages: 96,
    mapPages: [7, 9, 20],
    rotatedMap: true,
    creditsPg: 94,
    pageMap: `- pp. 1–5: Title, How to Use, Single Contents & R·A·G Spec Checklist, Master Timeline, Story Map (w/ UNIT OVERVIEW Trailer QR) & Quiz Scoreboard
- pp. 6–28: Part 1 (16 topic pages w/ paired OPEN LESSON + QUICK STORY QRs + 3 rotated 90° full-page GIS maps on pp. 7, 9, 20 + 4 Visual Focus pages on pp. 12, 17, 23, 28)
- pp. 29–33: Reference Dossier (Elections Data p. 29, Treaties p. 30, German Terms & Issue 6 Erratum p. 31, Who's Who 1–8 p. 32 & 9–16 p. 33)
- pp. 34–35: Part 2 Divider Spread (Opener + 16-Topic Active Recall Tracker)
- pp. 36–67: 16 facing Active Recall spreads (Left Recall Key / Right 8.5mm ruled write-in sheet — INTENTIONAL write-in space!)
- pp. 68–69: Part 3 Divider Spread (Opener + Quiz Score, Fix-It & Exam Readiness Log)
- pp. 70–79: 80-Question Quiz w/ MARK & FIX QRs (pp. 70–77) & Compact 2-page Answer Key (pp. 78–79)
- pp. 80–89: Paper 3 Exam Masterclass (80 Quick-Map, 81 Mock A, 82 Mock B, 83 Q1, 84 Q2a, 85 Q2b, 86 Q3a, 87 Q3b+c, 88–89 Q3d)
- pp. 90–93: 4-page Fillable Visual Knowledge Organiser Timeline + 90-Min Exam Clock on p. 93
- p. 94: Picture Credits & Provenance (compact font INTENTIONAL)
- p. 95: Free Digital Audio Hub & For Parents & Carers (ZERO school/bulk-order copy!)
- p. 96: Inside Back Cover (Exam-Day Checklist & Edition Details)`,
    mapCheck: 'Check rotated full-page maps (pp. 7, 9, 20) are cleanly rotated sideways (turn book 90° clockwise), labels are large and sharp with zero overlaps/clipping, borders look clean (no spikes/bowties), and Map 3 (p. 20) shows concentration camps + Berlin HQ cleanly without clutter.',
    writeInCheck: 'Note Active Recall right-hand sheets (pp. 37,39,...67) and Fillable Timeline boxes (pp. 90–93, including 2 writing lines per causal link) are INTENTIONALLY ruled write-in space.',
    domainChecks: `Check UK English spelling ("reorganisation", "favour", "honour", "per cent", etc.), accurate 1918–39 dates (strictly ZERO post-1939 WW2 drift such as Auschwitz, Stalingrad, D-Day), June 2026 Issue 6 Erratum (Concordat & Reich Church placed inside KT 3.3), Paper 3 marks (1 hr 30 mins, 52 marks = 48 + 4 SPaG on Q3d ONLY; mandatory Q2a OR Q2b choice), ZERO parentheses "(...)" inside >=8-mark model answer essays (pp. 84–89), ZERO stale page cross-references (e.g. 92p/94p, old pre-divider pages, or wrong map/focus/model page), strictly sober academic tone (ZERO playful jokes or stamps), ZERO school/bulk-order copy ("Ordering Bulk Class Sets", "30+ copies"), ZERO school names/emails, and ZERO "Hinge" labels.`,
    coverChecks: `barcode box on lower-right back is PURE EMPTY WHITE, unlettered 5.491 mm navy spine is cleanly centered (NO text on spine!), "For Edexcel GCSE" nominative phrasing, says "96 Full-Colour Pages" and "3 Giant Maps" / "3 Rotated Maps" (zero stale "92p"/"94p"/"4 Maps"/"6 Maps" text), ZERO bulk/school-order box, crisp cover photo, balanced back-cover spacing.`,
  },
  cme_new: {
    reportTitle: 'Conflict in the Middle East 90p v15 Full-Colour Visual Revision Guide — Gemini 4 Neon Batch Vision Proofread',
    role: 'senior Edexcel GCSE History Paper 2P (Option P5: Conflict in the Middle East, 1945–95, 1HI0/P5, 2026+) examiner',
    defaultDir: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_cme_new'),
    defaultCover: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_cme_new', 'kdp_wrap_cover.png'),
    aplusDir: 'G:\\My Drive\\HistoryStep Exports\\kdp\\cme_colour_90p_v15\\aplus',
    targetedPages: [2,5,8,12,16,29,30,32,33,48,54,64],
    defaultOut: path.join(ROOT, 'audits', 'kdp_prelaunch_qa', 'cme_colour_90p_v15_vision_audit.md'),
    totalPages: 90,
    mapPages: [8, 11, 13, 17, 22, 25, 28],
    rotatedMap: false,
    creditsPg: 88,
    pageMap: `- pp. 1–5: Title, How to Use, Single Contents & R·A·G Spec Checklist, Master Timeline, 12-Stop Winding Story Route (w/ UNIT TRAILER QR) & Quiz Scoreboard
- pp. 6–28: Part 1 (p. 6 is non-examined 1915–39 Background Context w/ Balfour Declaration extract; 15 examined topic pages w/ paired OPEN LESSON + QUICK STORY QRs + 7 portrait full-page GIS maps on pp. 8, 11, 13, 17, 22, 25, 28)
- pp. 29–31: Reference Dossier (14 Treaties & UN Resolutions p. 29, Who's Who 1–8 p. 30 & 9–16 p. 31)
- pp. 32–33: Part 2 Divider Spread (Opener + 15-Topic Active Recall Tracker)
- pp. 34–63: 15 facing Active Recall spreads (Left Recall Key / Right 8.5mm ruled write-in sheet — INTENTIONAL write-in space!)
- pp. 64–65: Part 3 Divider Spread (Opener + Quiz Score, Fix-It & Exam Readiness Log)
- pp. 66–75: 80-Question Quiz w/ MARK & FIX QRs (pp. 66–73) & Compact 2-page Answer Key (pp. 74–75)
- pp. 76–83: Paper 2P Exam Masterclass (76 Quick-Map, 77 Mock Paper, 78 Model Q1a+b, 79 Model Q2, 80–82 Models Q3 Opt 1–3, 83 Upgrade Clinic)
- pp. 84–87: 4-page Fillable Visual Knowledge Organiser Timeline + 55-Min Exam Clock on p. 87
- p. 88: Picture Credits & Provenance (compact font INTENTIONAL)
- p. 89: Free Digital Audio Hub & For Parents & Carers (ZERO school/bulk-order copy!)
- p. 90: Inside Back Cover (Exam-Day Checklist & Edition Details)`,
    mapCheck: 'Check portrait full-page GIS maps (pp. 8, 11, 13, 17, 22, 25, 28) have large sharp labels with zero overlaps/clipping, clean coastlines/borders (no spikes/bowties), and balanced legends.',
    writeInCheck: 'Note Active Recall right-hand sheets (pp. 35,37,...63) and Fillable Timeline boxes (pp. 84–87, including 2 writing lines per causal link) are INTENTIONALLY ruled write-in space.',
    domainChecks: `Check UK English spelling ("per cent", "organisation", "favour", "honour", etc.), strict 1945–95 examined window (p. 6 is explicitly non-examined 1915–39 context; strictly ZERO post-1995 drift beyond Nov 1995 / Rabin assassination / Oslo II), Education Act 1996 ss.406–407 statutory impartiality (balanced Israeli, Palestinian, Arab state, British, US, USSR, UN perspectives; ZERO "Israeli/Zionist" slash labels, ZERO singular "Israeli view" / "Arab view" / "Palestinian view"), Paper 2P marks (55 mins, 32 marks = Q1a [4] + Q1b [4] + Q2 [8] + Q3 Pick 2 of 3 [8+8], ZERO SPaG, ZERO sources), p. 6 has EXACTLY 2 QR codes (no middle banner QR!), ZERO parentheses "(...)" inside worked model prose & Upgrade Clinic rewrites (pp. 78–83), ZERO stale page cross-references (80p/86p, old pp. 74–77 or 80–83 for timeline, old p. 78–80 or 84–86 for back matter, "9 practice stems"), ZERO school/bulk-order copy, ZERO school names/emails, and ZERO "Hinge" labels.`,
    coverChecks: `barcode box on lower-right back is PURE EMPTY WHITE, unlettered 5.148 mm navy spine is cleanly centered (NO text on spine!), "For Edexcel GCSE" nominative phrasing, says "90 Full-Colour Pages" (zero stale "80"/"86 Full-Colour Pages"!), mentions Mock Paper / Colour Models accurately, ZERO bulk/school-order box, crisp Camp David cover photo, balanced back-cover spacing.`,
  },
  gcse_cold_war: {
    reportTitle: 'Superpower Relations & the Cold War 90p v8 Full-Colour Visual Revision Guide — Gemini 4 Neon Batch Vision Proofread',
    role: 'senior Edexcel GCSE History Paper 2P (Option P4: Superpower Relations & the Cold War, 1941–91, 1HI0/P4, 2026+) examiner',
    defaultDir: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_gcse_cold_war'),
    defaultCover: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_gcse_cold_war', 'kdp_wrap_cover.png'),
    aplusDir: 'G:\\My Drive\\HistoryStep Exports\\kdp\\cold_war_colour_90p_v8\\aplus',
    targetedPages: [2,3,4,8,10,12,16,17,19,23,27,31,34,38,39,40,44,64,72,78,87,88,90],
    defaultOut: path.join(ROOT, 'audits', 'kdp_prelaunch_qa', 'cold_war_colour_90p_v8_vision_audit.md'),
    totalPages: 90,
    mapPages: [8, 10, 17, 19, 27, 31],
    rotatedMap: true,
    creditsPg: 88,
    pageMap: `- pp. 1–5: Title, How to Use, Single Contents & R·A·G Spec Checklist, Master Timeline, 12-Stop Winding Story Route (w/ UNIT TRAILER QR) & Quiz Scoreboard
- pp. 6–31: Part 1 (12 topic pages w/ paired OPEN LESSON + QUICK STORY QRs + 6 rotated 90° full-page GIS maps on pp. 8, 10, 17, 19, 27, 31 + 7 Crisis Deep Dives/Visual Focus on pp. 12, 13, 15, 20, 23, 25, 29)
- pp. 32–37: Reference Dossier (Treaties p. 32, Leaders Matrix p. 33, 1989–91 Domino Collapse p. 34, Examiner Trap Buster p. 35, Who's Who 1–8 p. 36 & 9–16 p. 37)
- pp. 38–39: Part 2 Divider Spread (Opener + 12-Topic Active Recall Tracker)
- pp. 40–63: 12 facing Active Recall spreads (Left Recall Key / Right 8.5mm ruled write-in sheet — INTENTIONAL write-in space!)
- pp. 64–65: Part 3 Divider Spread (Opener + Quiz Score, Fix-It & Exam Readiness Log)
- pp. 66–75: 80-Question Quiz w/ MARK & FIX QRs (pp. 66–73) & Compact 2-page Answer Key (pp. 74–75)
- pp. 76–83: Paper 2P Exam Masterclass (76 Quick-Map, 77 Mock Paper, 78 Model Q1a+b, 79 Model Q2, 80–82 Models Q3 Opt 1–3, 83 Upgrade Clinic)
- pp. 84–87: 4-page Fillable Visual Knowledge Organiser Timeline + 55-Min Exam Clock on p. 87
- p. 88: Picture Credits & Provenance (compact font INTENTIONAL)
- p. 89: Free Digital Audio Hub & For Parents & Carers (ZERO school/bulk-order copy!)
- p. 90: Inside Back Cover (Exam-Day Checklist & Edition Details)`,
    mapCheck: 'Check rotated 90° full-page maps (pp. 8, 10, 17, 19, 27, 31) are cleanly rotated sideways (turn book 90° clockwise), labels are large and sharp with zero overlaps/clipping (especially Map 1 Hamburg Corridor p. 8 and Map 3 Berlin Wall p. 17!), clean coastlines/borders, crisp native HTML legends & Exam Key Takeaways, and zero "EDEXCEL" header strings inside SVGs.',
    writeInCheck: 'Note Active Recall right-hand sheets (pp. 41,43,...63) and Fillable Timeline boxes (pp. 84–87, including 2 writing lines per causal link) are INTENTIONALLY ruled write-in space.',
    domainChecks: `Check UK English spelling ("per cent", "organisation", "favour", "honour", etc.), strict 1941–91 window (ZERO Korean War or Vietnam War essay drift — brief 1-line 1968 US distraction context or firewall warning is fine), Paper 2P marks (55 mins, 32 marks = Q1a [4] + Q1b [4] + Q2 [8] + Q3 Pick 2 of 3 [8+8], ZERO SPaG, ZERO sources), ZERO parentheses "(...)" inside worked model prose & Upgrade Clinic rewrites (pp. 78–83), ZERO stale page cross-references ("80p", "86p", "of 80", "of 86", old timeline/back-matter page refs), ZERO "Education Act 1996" boilerplate (non-CME unit!), ZERO school/bulk-order copy, ZERO school names/emails, and ZERO "Hinge" labels.`,
    coverChecks: `barcode box on lower-right back is PURE EMPTY WHITE, unlettered 5.148 mm navy spine is cleanly centered (NO text on spine!), "For Edexcel GCSE" nominative phrasing, says "90 Full-Colour Pages" (zero stale "80"/"86 Full-Colour Pages"!), "6 Giant Maps", "6 rotated full-page maps, 7 deep dives & focus pages", mentions Mock Paper / Colour Models accurately, ZERO bulk/school-order box, crisp cover photo, balanced back-cover spacing.`,
  },
  edexcel_medicine: {
    reportTitle: 'Medicine in Britain 132p v11 Full-Colour Visual Revision Guide — Gemini 4 Neon Batch Vision Proofread',
    role: 'senior Edexcel GCSE History Paper 1 (Option 11: Medicine in Britain, c1250–present & British sector of the Western Front, 1914–18, 1HI0/11, 2026+) examiner',
    defaultDir: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_edexcel_medicine'),
    defaultCover: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_edexcel_medicine', 'kdp_wrap_cover.png'),
    aplusDir: 'G:\\My Drive\\HistoryStep Exports\\kdp\\medicine_colour_132p_v11\\aplus',
    targetedPages: [2,3,5,11,18,20,21,22,31,32,35,38,40,44,47,76,82,92,96,100,101,104,112,116,119,126,127,128,132],
    defaultOut: path.join(ROOT, 'audits', 'kdp_prelaunch_qa', 'medicine_colour_132p_v11_vision_audit.md'),
    totalPages: 132,
    mapPages: [33],
    rotatedMap: true,
    creditsPg: 130,
    pageMap: `- pp. 1–5: Title, How to Use, Single Contents & R·A·G Spec Checklist (Bank p. 129), Master Timeline, 5-Era Radial Visual Mind Map (w/ UNIT TRAILER QR) & Quiz Scoreboard
- pp. 6–40: Part 1 (27 topic pages w/ paired OPEN LESSON + QUICK STORY QRs except p. 40 which intentionally carries a single UNIT HUB QR because it is a book-only KT 5.7 Archival Sources page; web unit ends at lesson_5_6! + 7 Visual Focus pages on pp. 11, 17, 23, 24, 29, 31, 37 + 1 rotated 90° full-page Western Front Atlas on p. 33; p. 40 cross-refs Archive Bank on p. 129!)
- pp. 41–43: Reference Dossier (16 Key Laws & Milestones p. 41, Who's Who 1–8 p. 42 & 9–16 p. 43)
- pp. 44–45: Part 2 Divider Spread (Opener + 27-Topic 2-Column Active Recall Tracker)
- pp. 46–99: 27 facing Active Recall spreads (Left Recall Key / Right 8.5mm ruled write-in sheet — INTENTIONAL write-in space!)
- pp. 100–101: Part 3 Divider Spread (Opener + Quiz Score, Fix-It & Exam Readiness Log)
- pp. 102–111: 80-Question Quiz w/ MARK & FIX QRs (pp. 102–109) & Compact 2-page Answer Key (pp. 110–111)
- pp. 112–123: Paper 1 Exam Masterclass (112 Quick-Map, 113–114 Mock Exam Paper, 115 Q1a+b, 116 Q2a, 117 Q2b, 118 Q3, 119 Q4, 120–121 Q5, 122–123 Q6)
- pp. 124–128: 5-page Fillable Visual Knowledge Organiser Timeline + 80-Min Exam Clock on p. 128
- p. 129: Q2(b) Western Front Archive Cheat-Sheet & 7 Factors
- p. 130: 56-row Picture Credits & Provenance (compact font INTENTIONAL)
- p. 131: Free Digital Audio Hub & For Parents & Carers (ZERO school/bulk-order copy!)
- p. 132: Inside Back Cover (Exam-Day Checklist & Edition Details)`,
    mapCheck: 'Check rotated 90° full-page Western Front & Ypres Atlas (p. 33) is cleanly rotated sideways (turn book 90° clockwise), labels are large and sharp with zero overlaps/clipping, and Ypres inset is crisp.',
    writeInCheck: 'Note Active Recall right-hand sheets (pp. 47,49,...99) and Fillable Timeline boxes (pp. 124–128, including 2 writing lines per causal link) are INTENTIONALLY ruled write-in space.',
    domainChecks: `Check UK English spelling ("anaesthetic", "haemorrhage", "organisation", "per cent", "favour", etc.), accurate c1250–present & 1914–18 Western Front dates (Great Plague 1665, Vesalius 1543, Harvey 1628, Jenner 1796, Simpson 1847, Snow 1854, Pasteur 1861, Lister 1865, Public Health Act 1875, Salvarsan 606 1909, Penicillin 1928–44, NHS 1948, DNA 1953, Cushing 54%→29%), Paper 1 marks (1 hr 20 mins, 52 marks = 48 + 4 SPaG on Q5/Q6 ONLY; Section A Q1a/b [2+2] + Q2a [8] + Q2b [4]; Section B Q3 [4] + Q4 [12] + Q5 OR Q6 [16+4]), ZERO banned off-spec clinical jargon ("Clostridium", "Bartonella quintana", "hypovolaemic shock", "femoral artery", "brachial artery", "Pyrexia of Unknown Origin", "manganese steel", "steam autoclaves"), ZERO parentheses "(...)" inside worked model prose (pp. 115–123), ZERO stale page cross-references ("118p", "128p", "of 118", "of 128", old timeline/back-matter page refs; p. 40 MUST point to p. 129!), ZERO "Education Act 1996" boilerplate, ZERO school/bulk-order copy, ZERO school names/emails, and ZERO "Hinge" labels.`,
    coverChecks: `barcode box on lower-right back is PURE EMPTY WHITE, LETTERED 7.551 mm navy spine ("HISTORYSTEP · MEDICINE IN BRITAIN (c1250–PRESENT) · 1HI0/11" with italic lowercase c and clean >= 1.59 mm safe margins each side!), "For Edexcel GCSE" nominative phrasing, says "132 Full-Colour Pages" (zero stale "118"/"128 Full-Colour Pages"!), mentions Mock Paper / 7 Colour Models accurately, ZERO bulk/school-order box, symmetric Scutari cover photo, balanced back-cover spacing.`,
  },
  eee: {
    reportTitle: 'Early Elizabethan England 90p v2 Full-Colour Visual Revision Guide — Gemini 4 Neon Batch Vision Proofread',
    role: 'senior Edexcel GCSE History Paper 2B (Option B4: Early Elizabethan England, 1558–88, 1HI0/B4, 2026+) examiner',
    defaultDir: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_eee'),
    defaultCover: path.join(ROOT, 'temp_backups', 'kdp_wave5', 'final_eee', 'kdp_wrap_cover.png'),
    aplusDir: 'G:\\My Drive\\HistoryStep Exports\\kdp\\eee_colour_90p_v2\\aplus',
    targetedPages: [2,4,8,12,14,16,22,23,24,28,29,31,38,39,40,44,54,64,75,76,79,80,81,90],
    defaultOut: path.join(ROOT, 'audits', 'kdp_prelaunch_qa', 'eee_colour_90p_v2_vision_audit.md'),
    totalPages: 90,
    mapPages: [8, 12, 22, 29],
    rotatedMap: true,
    creditsPg: 88,
    pageMap: `- pp. 1–5: Title, How to Use, Single Contents & R·A·G Spec Checklist (26 verbatim points), Master Timeline, 12-Stop Winding Story Route (w/ UNIT TRAILER QR) & Quiz Scoreboard
- pp. 6–32: Part 1 (p. 6 is non-examined 1533–58 Tudor Inheritance setup; 12 examined topic pages w/ paired OPEN LESSON + QUICK STORY QRs; 4 rotated 90° full-page GIS maps on pp. 8, 12, 22, 29; 10 visual focus/deep dives on pp. 10, 14, 16, 17, 20, 23, 25, 27, 31, 32)
- pp. 33–37: Reference Dossier (14 Laws, Treaties & Documents p. 33, 30-Year Threat Wave & Killer Numbers p. 34, Paper 2B Trap Buster & 1558–88 Firewall p. 35, Who's Who 1–8 p. 36 & 9–16 p. 37)
- pp. 38–39: Part 2 Divider Spread (Opener + 12-Topic Active Recall Tracker)
- pp. 40–63: 12 facing Active Recall spreads (Left Recall Key / Right 8.5mm ruled write-in sheet — INTENTIONAL write-in space!)
- pp. 64–65: Part 3 Divider Spread (Opener + Quiz Score, Fix-It & Exam Readiness Log)
- pp. 66–75: 80-Question Quiz w/ MARK & FIX QRs (pp. 66–73) & Compact 2-page Answer Key (pp. 74–75)
- pp. 76–83: Paper 2B Exam Masterclass (76 Quick-Map, 77 Mock Paper, 78 Model Q1a+b, 79 Model Q2, 80 Model Q3, 81 Model Q4, 82 Upgrade Clinic, 83 6 Bonus Stems)
- pp. 84–87: 4-page Fillable Visual Knowledge Organiser Timeline + 55-Min Paper 2B Exam Clock on p. 87
- p. 88: 58-row Picture Credits & Provenance (compact font INTENTIONAL)
- p. 89: Free Digital Audio Hub & For Parents & Carers (ZERO school/bulk-order copy!)
- p. 90: Inside Back Cover (Exam-Day Checklist & Edition Details)`,
    mapCheck: 'Check rotated 90° full-page maps (pp. 8, 12, 22, 29) are cleanly rotated sideways (turn book 90° clockwise), labels are large and sharp with zero overlaps/clipping, clean coastlines/borders, crisp native HTML legends & Exam Key Takeaways, and zero "EDEXCEL" header strings inside SVGs.',
    writeInCheck: 'Note Active Recall right-hand sheets (pp. 41,43,...63) and Fillable Timeline boxes (pp. 84–87, including 2 writing lines per causal link) are INTENTIONALLY ruled write-in space.',
    domainChecks: `Check UK English spelling ("per cent", "organisation", "favour", "honour", "colonisation", etc.), strict 1558–1588 examined window (p. 6 is explicitly non-examined 1533–58 context; 1590 Roanoke relief coda is fine as conclusion to 1587 colony; strictly ZERO 1601 Poor Law, ZERO 1599 Globe, ZERO Essex Rebellion), exact Marian bishops fact (all surviving Marian bishops except Anthony Kitchin of Llandaff refused the 1559 Oath and were deprived — NEVER "twenty-six Catholic bishops" or "26 of 27"), exact titles ("Supreme Governor", not "Supreme Head" for Elizabeth), Paper 2B marks (55 mins, 32 marks = Q1a [2] + Q1b [2] + Q2 [12] + EITHER Q3 OR Q4 [16], ZERO SPaG, ZERO sources), ZERO parentheses "(...)" inside >=8-mark model answer essays (pp. 79–81), ZERO stale page cross-references, ZERO "Education Act 1996" boilerplate, ZERO school/bulk-order copy, ZERO school names/emails, ZERO "Hinge" labels, ZERO literal HTML tags (like "<b>"), and ZERO "..." truncations on p. 88.`,
    coverChecks: `barcode box on lower-right back is PURE EMPTY WHITE, unlettered 5.148 mm navy spine is cleanly centered (NO text on spine!), "For Edexcel GCSE" nominative phrasing, says "90 Full-Colour Pages" (zero stale "86 Full-Colour Pages"!), "4 Giant Maps", "4 rotated full-page maps, 10 focus & deep-dive pages", "12 Write-In Recall Spreads", "80 Qs + 4 Colour Models", full uncropped Armada Portrait (crown + both Armada windows + globe visible), ZERO bulk/school-order box, ZERO "KT" or "Blurt" on cover, balanced back-cover spacing.`,
  },
};

function parseArgs(argv) {
  const unitArg = argv.find((a) => a.startsWith('--unit='));
  const unit = unitArg ? unitArg.slice('--unit='.length).trim() : 'weimar_nazi_germany';
  if (unit !== 'all' && !BOOK_SPECS[unit]) {
    throw new Error(`Unknown --unit="${unit}". Available: all, ${UNIT_ORDER.join(', ')}`);
  }
  const out = {
    unit,
    dir: null,
    cover: null,
    pages: null,
    includeCover: true,
    includeAplus: false,
    targeted: false,
    out: null,
    batchSize: 4,
    concurrency: 4,
    model: 'gemini-4-neon',
    tier: 'batch',
    dirTemplate: null,
    outSuffix: '',
    stateFile: path.join(ROOT, 'temp_backups', unit === 'all' ? 'kdp_vision_batch_state.json' : `kdp_vision_batch_${unit}.json`),
    fresh: false,
  };
  for (const a of argv) {
    if (a.startsWith('--dir=')) out.dir = path.resolve(a.slice('--dir='.length).trim());
    else if (a.startsWith('--cover=')) out.cover = path.resolve(a.slice('--cover='.length).trim());
    else if (a.startsWith('--pages=')) {
      out.pages = a
        .slice('--pages='.length)
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n > 0);
      out.includeCover = false;
    } else if (a === '--include-cover') out.includeCover = true;
    else if (a === '--no-cover') out.includeCover = false;
    else if (a === '--include-aplus') out.includeAplus = true;
    else if (a === '--targeted') out.targeted = true;
    else if (a.startsWith('--out=')) out.out = path.resolve(a.slice('--out='.length).trim());
    else if (a.startsWith('--batch-size=')) out.batchSize = Math.max(1, Math.min(6, Number(a.slice('--batch-size='.length)) || 4));
    else if (a.startsWith('--concurrency=')) out.concurrency = Math.max(1, Math.min(5, Number(a.slice('--concurrency='.length)) || 4));
    else if (a.startsWith('--model=')) out.model = a.slice('--model='.length).trim();
    else if (a.startsWith('--tier=')) out.tier = a.slice('--tier='.length).trim().toLowerCase();
    else if (a.startsWith('--dir-template=')) out.dirTemplate = a.slice('--dir-template='.length).trim();
    else if (a.startsWith('--out-suffix=')) out.outSuffix = a.slice('--out-suffix='.length).trim();
    else if (a.startsWith('--state-file=')) out.stateFile = path.resolve(a.slice('--state-file='.length).trim());
    else if (a === '--fresh') out.fresh = true;
  }
  if (!['batch', 'flex', 'standard'].includes(out.tier)) {
    throw new Error(`Invalid --tier="${out.tier}". Use batch, flex, or standard.`);
  }
  if (unit === 'all' && (out.pages || out.dir || out.cover || out.out)) {
    throw new Error('--unit=all uses built-in per-book paths; omit --dir/--cover/--pages/--out.');
  }
  return out;
}

function loadGeminiApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const envName of ['.env.local', '.env']) {
    const p = path.join(ROOT, envName);
    if (!fs.existsSync(p)) continue;
    const raw = fs.readFileSync(p, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*GEMINI_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) return m[1].replace(/^["']|["']$/g, '').trim();
    }
  }
  throw new Error('GEMINI_API_KEY not found in environment or .env.local');
}

function extractModelText(json) {
  const fromSteps = (json.steps || [])
    .filter((s) => s.type === 'model_output')
    .flatMap((s) => s.content || [])
    .filter((c) => c.type === 'text')
    .map((c) => c.text || '')
    .join('\n')
    .trim();
  if (fromSteps) return fromSteps;
  if (typeof json.output_text === 'string' && json.output_text.trim()) return json.output_text.trim();
  return '';
}

function extractCandidateText(candidateResp) {
  const parts = candidateResp?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();
}

function parseJsonLoose(txt) {
  const cleaned = String(txt || '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {}
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {}
  }
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first >= 0 && last > first) {
    try {
      return JSON.parse(cleaned.slice(first, last + 1));
    } catch {}
  }
  return null;
}

function normalizeInteractionsUsage(u) {
  if (!u || typeof u !== 'object') return { input: 0, cached: 0, output: 0, thoughts: 0 };
  const input = Number(u.total_input_tokens ?? u.input_tokens ?? u.prompt_token_count ?? 0) || 0;
  const cached = Number(u.total_cached_tokens ?? u.cached_tokens ?? u.cached_content_token_count ?? 0) || 0;
  const output = Number(u.total_output_tokens ?? u.output_tokens ?? u.candidates_token_count ?? 0) || 0;
  const thoughts = Number(u.total_thought_tokens ?? u.thought_tokens ?? u.thoughts_token_count ?? 0) || 0;
  return { input, cached, output, thoughts };
}

function normalizeGenerateContentUsage(u) {
  if (!u || typeof u !== 'object') return { input: 0, cached: 0, output: 0, thoughts: 0 };
  const input = Number(u.promptTokenCount ?? 0) || 0;
  const cached = Number(u.cachedContentTokenCount ?? 0) || 0;
  const candidates = Number(u.candidatesTokenCount ?? 0) || 0;
  const thoughts = Number(u.thoughtsTokenCount ?? 0) || 0;
  return { input, cached, output: candidates + thoughts, thoughts };
}

async function prepareJpegBase64(filePath, maxW = 1080) {
  const buf = await sharp(filePath)
    .resize({ width: maxW, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
  return buf.toString('base64');
}

function buildAplusPrompt(spec, items) {
  const labels = items.map((it, idx) => `Image ${idx + 1}: ${it.label}`).join('\n');
  return `You are an Amazon KDP Compliance & Visual Design auditor reviewing Amazon A+ Content banners (${spec.totalPages}p edition, ${spec.reportTitle}).

Inspect EVERY attached A+ image strictly:
${labels}

Check EVERY image for these HARD KDP A+ POLICY & DESIGN rules:
1. ZERO_QR_CODES (CRITICAL HIGH): Flag ANY visible QR code (even partially exposed/peeking behind an AUDIO mask badge!) anywhere in ANY A+ banner pixel.
2. ZERO_URLS_DOMAINS (HIGH): Flag ANY visible URL or domain (.co.uk, .com, www, http) on any banner or mocked-up front cover.
3. ZERO_PROMO_WORDS (HIGH): Flag ANY Amazon-rejected promo word ("free", "bonus", "best", "save", "discount", "new", "#1", "scan qr", "official edexcel", "blurt").
4. ACCURATE_METADATA (HIGH/MED): Confirm page counts (${spec.totalPages}p), map counts, paper codes, covers, and upright/rotated maps match Wave 5 (Weimar 96p / 3 Atlas Maps; CME 90p / 7 Atlas Maps; Cold War 90p / 6 Giant Maps; Medicine 132p / Ypres Atlas; EEE 90p / 4 Giant Maps).
5. VISUAL_CRAFT & MOBILE_360PX (MED/LOW): Check cropping (no sliced headlines/bottom boxes/callouts), contrast, and crisp 360px mobile readability on APLUS_MOBILE_PREVIEW_360PX.

Mark clean images "PASS" with empty "issues": []. Return ONLY valid JSON:
{
  "pages": [
    {
      "page": "<label exactly as listed above>",
      "status": "PASS",
      "issues": [
        { "severity": "HIGH", "category": "APLUS_QR", "detail": "...", "fix": "..." }
      ]
    }
  ]
}`;
}

function buildBatchPrompt(spec, items) {
  if (items.every((it) => it.isAplus)) return buildAplusPrompt(spec, items);
  const labels = items.map((it, idx) => `Image ${idx + 1}: ${it.label}`).join('\n');
  const isCover = items.some((it) => it.isCover);
  const hasMap = items.some((it) => spec.mapPages.includes(it.pageNo));
  return `You are an independent senior UK print book designer (Oxford / Hodder / Pearson Revise standard) and ${spec.role} performing a strict final pre-Amazon visual & editorial QA proofread of a ${spec.totalPages}-page full-colour 8.5×11 in Visual Revision Guide & Active Recall Book (paired with a matte wraparound cover).

Book architecture (for stale-page-reference checking — pages MUST fall within 1–${spec.totalPages}):
${spec.pageMap}

INTENTIONAL DESIGN CHOICES (do NOT flag these as defects):
- Picture Credits page (p. ${spec.creditsPg}) is intentionally compact (~7.5–8.0pt) to keep all rights rows on 1 clean page.
- ${spec.writeInCheck}
- ${spec.rotatedMap ? 'Rotated 90° clockwise maps ("turn book 90° clockwise") are intentionally sideways.' : 'Portrait full-page maps are upright.'}
- Part 3 Quick-Fire Quiz pages intentionally contain white framed write-in answer boxes, ✓/✗ tick boxes, and a top-right MARK & FIX QR code.
- Part 1 topic headers intentionally pair OPEN LESSON and QUICK STORY QR codes; Page 5 includes a UNIT TRAILER / UNIT OVERVIEW QR code.
- Part 2 and Part 3 Divider Spreads intentionally include a full-colour dark-navy opener page on the left and a write-in tracking/progress log table on the right.
- Named author attribution ("Written by ...") on the front cover, title page, copyright imprint, and inside back cover is intentional.

Inspect EVERY attached image carefully:
${labels}

Check EVERY image strictly for these 5 pillars:
1. READABILITY / FONT_SIZE: Any text that looks genuinely small, cramped, faint, or hard for a 14–16-year-old to read in print (outside intentional p. ${spec.creditsPg} credits) — OR any content page (especially Model Answers, Quick-Map, Visual Focus pages) with obvious wasted space that could look awkward.
2. MAP_QUALITY${hasMap ? ' (CRITICAL ON THIS BATCH)' : ''}: ${spec.mapCheck}
3. SOURCES / QR / IMAGES: Flag ANY unreadable photographed document/form, corner copyright watermark (e.g. "© Staatsarchiv"), cropped heads/faces, blurry/muddy archival photo, duplicate photo on same page, or visibly tiny/cramped QR code that might struggle to scan on uncoated KDP paper.
4. LAYOUT / GAP / BOTTOM_VOID / CLIP: Flag awkward vertical gaps between boxes, excessive empty space above the footer (more than ~18mm on non-write-in content pages), overlapping text, clipped descenders, bleed/trim issues, or broken alignment.
5. FACTS / UK_ENGLISH / SPEC / CROSS_REFS / TONE: ${spec.domainChecks}${isCover ? `\nFor the WRAPAROUND COVER, also check: ${spec.coverChecks}` : ''}

SEVERITY RULES:
- HIGH: Must fix before printing (overlap, clip, illegible scan/watermark, wrong date/fact/mark/stale page ref, out-of-window drift, parentheses in >=8m model essay, barcode/spine violation, school/bulk-order copy, map clutter/spike/collision, major empty void > 24mm on non-write-in page).
- MED: Should fix for commercial polish (noticeably small/cramped font, bottom void ~18–24mm on non-write-in page, slightly small QR code, minor spacing/alignment issue, weak contrast, awkward phrasing).
- LOW: Optional micro-polish (minor aesthetic suggestion only).

Do NOT invent issues where a page looks balanced, accurate, and Oxford/Hodder print-ready. Mark clean pages as "PASS" with empty "issues": [].
Return ONLY valid JSON matching this exact schema (no prose outside JSON):
{
  "pages": [
    {
      "page": "<label exactly as listed above>",
      "status": "PASS",
      "issues": [
        {
          "severity": "HIGH",
          "category": "FONT_SIZE",
          "detail": "Exact location and description of what you see",
          "fix": "Concise actionable fix"
        }
      ]
    }
  ]
}`;
}

function collectBookBatches(spec, dir, cover, pagesFilter, includeCover, batchSize, includeAplus = false) {
  if (!fs.existsSync(dir)) throw new Error(`Previews directory not found: ${dir}`);
  const items = [];
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^p\d+\.png$/i.test(f))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  for (const f of files) {
    const pNo = Number(f.match(/\d+/)[0]);
    if (pagesFilter && !pagesFilter.includes(pNo)) continue;
    items.push({ label: `Page ${pNo}`, pageNo: pNo, isCover: false, filePath: path.join(dir, f) });
  }
  const batches = [];
  if (includeCover && cover && fs.existsSync(cover)) {
    batches.push([{ label: 'WRAPAROUND COVER (Back + Spine + Front)', pageNo: 0, isCover: true, filePath: cover }]);
  }
  for (let i = 0; i < items.length; i += batchSize) {
    batches.push(items.slice(i, i + batchSize));
  }
  if (includeAplus && spec.aplusDir && fs.existsSync(spec.aplusDir)) {
    const aplusFiles = [
      '01_hero_banner.png',
      '02_topic_page_closeup.png',
      '03_grade9_model_full.png',
      '04_recall_and_map.png',
      '05_series_fallback.png',
      'APLUS_MOBILE_PREVIEW_360PX.png',
    ];
    const aplusItems = aplusFiles
      .map((f) => ({ label: `APLUS: ${f}`, pageNo: 0, isCover: false, isAplus: true, filePath: path.join(spec.aplusDir, f) }))
      .filter((x) => fs.existsSync(x.filePath));
    // Group A+ images separately (3 per request for high clarity!)
    for (let i = 0; i < aplusItems.length; i += 3) {
      batches.push(aplusItems.slice(i, i + 3));
    }
  }
  return { itemCount: items.length, batches };
}

function writeReport({ spec, unit, outPath, model, tier, itemCount, includeCover, totals, allPages, errorCount }) {
  const rates = PRICING_PER_1M[tier];
  const uncachedInput = Math.max(0, totals.input - totals.cached);
  const estUsd = (uncachedInput * rates.input + totals.cached * rates.cached + totals.output * rates.output) / 1_000_000;

  const allIssues = [];
  for (const p of allPages) {
    for (const iss of p.issues || []) {
      allIssues.push({ page: p.page, ...iss });
    }
  }
  const high = allIssues.filter((i) => i.severity === 'HIGH');
  const med = allIssues.filter((i) => i.severity === 'MED');
  const low = allIssues.filter((i) => i.severity === 'LOW');
  const cleanCount = allPages.filter((p) => (p.issues || []).length === 0).length;

  const lines = [
    `# ${spec.reportTitle}`,
    '',
    `- **Unit:** \`${unit}\` (${spec.totalPages}p)`,
    `- **Audited:** ${new Date().toISOString()}`,
    `- **Model & Service Tier:** \`${model}\` · **\`${tier}\`** (${tier === 'standard' ? 'standard rate' : '50%-off discount'})`,
    `- **Scope:** ${itemCount} interior page(s)${includeCover ? ' + Wraparound Cover' : ''}${allPages.some((p) => String(p.page || '').startsWith('APLUS:')) ? ' + A+ Content Pack (5 banners + 360px mobile preview)' : ''}${errorCount ? ` (**${errorCount} API/parse error item(s)**)` : ''}`,
    `- **Token Usage & Est. Cost:** input=\`${totals.input.toLocaleString()}\` (cached=\`${totals.cached.toLocaleString()}\`, uncached=\`${uncachedInput.toLocaleString()}\`) · output=\`${totals.output.toLocaleString()}\` (thoughts=\`${totals.thoughts.toLocaleString()}\`) · **est. \`$${estUsd.toFixed(4)}\` USD**`,
    `- **Summary:** **${high.length} HIGH** · **${med.length} MED** · **${low.length} LOW** (${cleanCount}/${allPages.length} pages clean PASS)`,
    '',
    '## Findings (Sorted by Severity)',
    '',
  ];

  if (!allIssues.length) {
    lines.push('All audited pages passed with **0 issues**.');
  } else {
    lines.push('| Severity | Page | Category | Finding | Suggested Fix |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    const rank = { HIGH: 0, MED: 1, LOW: 2 };
    const sorted = [...allIssues].sort((a, b) => (rank[a.severity] ?? 9) - (rank[b.severity] ?? 9));
    for (const it of sorted) {
      const escCell = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
      lines.push(`| **${escCell(it.severity)}** | ${escCell(it.page)} | ${escCell(it.category)} | ${escCell(it.detail)} | ${escCell(it.fix)} |`);
    }
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
  return { high: high.length, med: med.length, low: low.length, estUsd };
}

function saveState(stateFile, state) {
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf8');
}

// =========================================================================
// ASYNC 50%-OFF BATCH API MODE (`models/<model>:batchGenerateContent`)
// =========================================================================
async function runBatchApiMode({ args, apiKey, targets }) {
  let state;
  if (!args.fresh && fs.existsSync(args.stateFile)) {
    state = JSON.parse(fs.readFileSync(args.stateFile, 'utf8'));
    console.log(`[BATCH-VISION] Resuming state from ${args.stateFile} (${Object.keys(state.books || {}).length} book(s))`);
  } else {
    state = { model: args.model, tier: 'batch', createdAt: new Date().toISOString(), books: {} };
    if (args.fresh && fs.existsSync(args.stateFile)) {
      fs.unlinkSync(args.stateFile);
    }
  }

  // Phase A: Submit chunks (strictly <= 10 requests and <= 12 MB JSON per chunk)
  // First chunk POST acts as a fail-fast schema/auth probe before submitting anything else.
  let probeDone = Object.values(state.books).some((b) => (b.chunks || []).length > 0);
  for (const t of targets) {
    if (state.books[t.unit]?.status === 'done') {
      console.log(`[BATCH-VISION] ${t.unit}: already done (${state.books[t.unit].outPath})`);
      continue;
    }
    const { itemCount, batches } = collectBookBatches(t.spec, t.dir, t.cover, t.pages, t.includeCover, args.batchSize, t.includeAplus);
    if (!state.books[t.unit]) {
      state.books[t.unit] = {
        unit: t.unit,
        outPath: t.outPath,
        itemCount,
        includeCover: t.includeCover,
        status: 'submitting',
        totalRequests: batches.length,
        chunks: [],
      };
      saveState(args.stateFile, state);
    }
    const bookState = state.books[t.unit];
    if (bookState.chunks.length > 0) {
      const submittedCount = bookState.chunks.reduce((n, c) => n + c.requests.length, 0);
      if (submittedCount >= batches.length) {
        console.log(`[BATCH-VISION] ${t.unit}: all ${batches.length} request(s) already submitted across ${bookState.chunks.length} chunk(s).`);
        continue;
      }
      // Resume submitting remaining batches after submittedCount
      console.log(`[BATCH-VISION] ${t.unit}: resuming submission from batch ${submittedCount}/${batches.length}...`);
    }

    const startIdx = bookState.chunks.reduce((n, c) => n + c.requests.length, 0);
    let currentChunk = [];
    let currentBytes = 0;

    const flushChunk = async () => {
      if (!currentChunk.length) return;
      const chunkNum = bookState.chunks.length + 1;
      const displayName = `hs-vision-${t.unit.slice(0, 12)}-c${chunkNum}-${Date.now()}`;
      const bodyStr = JSON.stringify({
        batch: {
          display_name: displayName,
          input_config: {
            requests: {
              requests: currentChunk.map((c) => c.payload),
            },
          },
        },
      });
      const mb = (Buffer.byteLength(bodyStr, 'utf8') / 1048576).toFixed(2);

      let batchName = null;
      const maxAttempts = probeDone ? 4 : 1;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${args.model}:batchGenerateContent`,
            {
              method: 'POST',
              signal: AbortSignal.timeout(120000),
              headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
              body: bodyStr,
            }
          );
          if (!res.ok) {
            const errTxt = (await res.text().catch(() => '')).slice(0, 400);
            if ([400, 401, 403, 404].includes(res.status) || attempt === maxAttempts) {
              throw Object.assign(new Error(`Batch create failed (${res.status}) for ${t.unit} chunk ${chunkNum}: ${errTxt}`), { fatal: true });
            }
            console.warn(`  [SUBMIT RETRY ${attempt}/${maxAttempts}] HTTP ${res.status} — waiting ${attempt * 5}s`);
            await new Promise((r) => setTimeout(r, attempt * 5000));
            continue;
          }
          const created = await res.json();
          batchName = created.name;
          if (!batchName) throw new Error(`Batch create returned no name for ${t.unit} chunk ${chunkNum}`);
          probeDone = true;
          break;
        } catch (err) {
          if (err && err.fatal) throw err;
          if (attempt === maxAttempts) throw err;
          await new Promise((r) => setTimeout(r, attempt * 5000));
        }
      }

      bookState.chunks.push({
        chunkNum,
        batchName,
        state: 'BATCH_STATE_PENDING',
        bytes: Buffer.byteLength(bodyStr, 'utf8'),
        requests: currentChunk.map((c) => ({ key: c.key, labels: c.labels })),
        done: false,
        pages: [],
        usage: { input: 0, cached: 0, output: 0, thoughts: 0 },
        errors: 0,
      });
      saveState(args.stateFile, state);
      console.log(`[BATCH-VISION] Submitted ${t.unit} chunk ${chunkNum} -> ${batchName} (${currentChunk.length} reqs, ${mb} MB)`);
      currentChunk = [];
      currentBytes = 0;
    };

    for (let bi = startIdx; bi < batches.length; bi++) {
      const batch = batches[bi];
      const key = `${t.unit}-req-${bi}`;
      const parts = [{ text: buildBatchPrompt(t.spec, batch) }];
      for (const it of batch) {
        const isMap = t.spec.mapPages.includes(it.pageNo);
        const maxW = (it.isCover || it.isAplus) ? 1400 : (isMap ? 1300 : 1080);
        const data = await prepareJpegBase64(it.filePath, maxW);
        parts.push({ inlineData: { mimeType: 'image/jpeg', data } });
      }
      const payload = {
        metadata: { key },
        request: {
          contents: [{ role: 'user', parts }],
          generationConfig: { responseMimeType: 'application/json' },
        },
      };
      const reqBytes = Buffer.byteLength(JSON.stringify(payload), 'utf8');
      if (currentChunk.length > 0 && (currentChunk.length >= MAX_CHUNK_REQUESTS || currentBytes + reqBytes > MAX_CHUNK_BYTES)) {
        await flushChunk();
      }
      currentChunk.push({ key, labels: batch.map((x) => x.label), payload });
      currentBytes += reqBytes;
    }
    await flushChunk();
    bookState.status = 'polling';
    saveState(args.stateFile, state);
  }

  // Phase B: Unified Polling Loop across all active chunks
  const finalizeBookIfReady = (t) => {
    const bookState = state.books[t.unit];
    if (!bookState || bookState.status === 'done') return;
    if (!bookState.chunks.every((c) => c.done)) return;

    const allPages = bookState.chunks.flatMap((c) => c.pages || []);
    const totals = bookState.chunks.reduce(
      (acc, c) => ({
        input: acc.input + (c.usage?.input || 0),
        cached: acc.cached + (c.usage?.cached || 0),
        output: acc.output + (c.usage?.output || 0),
        thoughts: acc.thoughts + (c.usage?.thoughts || 0),
      }),
      { input: 0, cached: 0, output: 0, thoughts: 0 }
    );
    const errorCount = bookState.chunks.reduce((n, c) => n + (c.errors || 0), 0);
    const summary = writeReport({
      spec: t.spec,
      unit: t.unit,
      outPath: bookState.outPath,
      model: args.model,
      tier: 'batch',
      itemCount: bookState.itemCount,
      includeCover: bookState.includeCover,
      totals,
      allPages,
      errorCount,
    });
    bookState.status = 'done';
    bookState.summary = { ...summary, totals, errorCount };
    saveState(args.stateFile, state);
    console.log(`\n[BATCH-VISION] ✅ ${t.unit} REPORT WRITTEN -> ${bookState.outPath} (${summary.high} HIGH · ${summary.med} MED · ${summary.low} LOW | est. $${summary.estUsd.toFixed(4)} | errors=${errorCount})`);
  };

  // Finalize any books already done from resumed chunks
  for (const t of targets) finalizeBookIfReady(t);

  for (let poll = 1; poll <= MAX_POLLS; poll++) {
    const pending = [];
    for (const t of targets) {
      const bs = state.books[t.unit];
      if (!bs || bs.status === 'done') continue;
      for (const ch of bs.chunks) {
        if (!ch.done) pending.push({ target: t, bookState: bs, chunk: ch });
      }
    }
    if (pending.length === 0) break;

    if (poll > 1) await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));

    let failedCount = 0;
    let changed = false;
    for (const item of pending) {
      const { target, chunk } = item;
      const pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${chunk.batchName}`, {
        signal: AbortSignal.timeout(90000),
        headers: { 'x-goog-api-key': apiKey },
      }).catch((e) => ({ ok: false, status: 'NET', text: async () => String(e) }));

      if (!pollRes || !pollRes.ok) {
        console.warn(`  [POLL ${poll}] ${target.unit} c${chunk.chunkNum}: transient fetch issue (${pollRes?.status})`);
        continue;
      }
      const pollJson = await pollRes.json();
      const newState = pollJson.metadata?.state || pollJson.state || 'UNKNOWN';
      if (newState !== chunk.state) {
        console.log(`  [POLL ${poll}] ${target.unit} c${chunk.chunkNum} (${chunk.batchName}): ${chunk.state} -> ${newState}`);
        chunk.state = newState;
        changed = true;
      }

      if (newState === 'BATCH_STATE_SUCCEEDED') {
        const entries =
          pollJson.response?.inlinedResponses?.inlinedResponses ||
          pollJson.response?.inlinedResponses ||
          [];
        const reqByKey = new Map(chunk.requests.map((r) => [r.key, r]));
        const matchedKeys = new Set();
        const chunkPages = [];
        const chunkUsage = { input: 0, cached: 0, output: 0, thoughts: 0 };
        let chunkErrors = 0;

        entries.forEach((entry, idx) => {
          const k = entry?.metadata?.key;
          const reqMeta = (k && reqByKey.get(k)) || chunk.requests[idx];
          if (reqMeta) matchedKeys.add(reqMeta.key);

          if (entry?.error) {
            chunkErrors++;
            const lbl = reqMeta ? reqMeta.labels.join(', ') : `req#${idx}`;
            chunkPages.push({
              page: lbl,
              status: 'ERROR',
              issues: [{ severity: 'HIGH', category: 'API_ERROR', detail: `Batch request error: ${JSON.stringify(entry.error).slice(0, 260)}`, fix: 'Re-run targeted --pages audit.' }],
            });
            return;
          }
          const resp = entry?.response;
          const u = normalizeGenerateContentUsage(resp?.usageMetadata);
          chunkUsage.input += u.input;
          chunkUsage.cached += u.cached;
          chunkUsage.output += u.output;
          chunkUsage.thoughts += u.thoughts;

          const text = extractCandidateText(resp);
          const parsed = parseJsonLoose(text);
          if (parsed && Array.isArray(parsed.pages)) {
            chunkPages.push(...parsed.pages);
          } else {
            chunkErrors++;
            const lbl = reqMeta ? reqMeta.labels.join(', ') : `req#${idx}`;
            chunkPages.push({
              page: lbl,
              status: 'ERROR',
              issues: [{ severity: 'HIGH', category: 'PARSE_ERROR', detail: `Unparseable JSON response: ${text.slice(0, 220)}`, fix: 'Re-run targeted --pages audit.' }],
            });
          }
        });

        for (const r of chunk.requests) {
          if (!matchedKeys.has(r.key)) {
            chunkErrors++;
            chunkPages.push({
              page: r.labels.join(', '),
              status: 'ERROR',
              issues: [{ severity: 'HIGH', category: 'MISSING_RESPONSE', detail: `No batch response returned for key ${r.key}`, fix: 'Re-run targeted --pages audit.' }],
            });
          }
        }

        chunk.pages = chunkPages;
        chunk.usage = chunkUsage;
        chunk.errors = chunkErrors;
        chunk.done = true;
        changed = true;
        console.log(`  [DONE] ${target.unit} c${chunk.chunkNum}: ${chunkPages.length} page(s), errors=${chunkErrors}, in=${chunkUsage.input}, cached=${chunkUsage.cached}, out=${chunkUsage.output} (think=${chunkUsage.thoughts})`);
        finalizeBookIfReady(target);
      } else if (['BATCH_STATE_FAILED', 'BATCH_STATE_CANCELLED', 'BATCH_STATE_EXPIRED'].includes(newState)) {
        failedCount++;
        const errMsg = JSON.stringify(pollJson.error || pollJson.metadata?.error || {}).slice(0, 320);
        throw new Error(`Batch chunk failed (${target.unit} c${chunk.chunkNum} / ${chunk.batchName}): ${newState} ${errMsg}`);
      }
    }

    if (changed) saveState(args.stateFile, state);
    if (poll % 3 === 0) {
      const left = targets.flatMap((t) => (state.books[t.unit]?.chunks || []).filter((c) => !c.done)).length;
      if (left > 0) console.log(`  [HEARTBEAT poll ${poll}/${MAX_POLLS}] ${left} chunk(s) still running...`);
    }
    if (failedCount > 0) throw new Error(`${failedCount} batch chunk(s) failed.`);
  }

  const stillPending = targets.flatMap((t) => (state.books[t.unit]?.chunks || []).filter((c) => !c.done));
  if (stillPending.length > 0) {
    throw new Error(`Timed out waiting for ${stillPending.length} chunk(s). State saved to ${args.stateFile} — re-run without --fresh to resume polling.`);
  }

  // Grand summary
  let grandUsd = 0;
  let grandHi = 0;
  let grandMed = 0;
  let grandLow = 0;
  let grandErr = 0;
  console.log('\n=== PHASE 5 BATCH VISION PROOFREAD GRAND SUMMARY ===');
  for (const t of targets) {
    const s = state.books[t.unit]?.summary;
    if (!s) continue;
    grandUsd += s.estUsd;
    grandHi += s.high;
    grandMed += s.med;
    grandLow += s.low;
    grandErr += s.errorCount;
    console.log(`  ${t.unit.padEnd(21)} ${String(s.high).padStart(3)} HIGH · ${String(s.med).padStart(3)} MED · ${String(s.low).padStart(3)} LOW | err=${s.errorCount} | est. $${s.estUsd.toFixed(4)}`);
  }
  console.log(`  TOTAL                 ${String(grandHi).padStart(3)} HIGH · ${String(grandMed).padStart(3)} MED · ${String(grandLow).padStart(3)} LOW | err=${grandErr} | est. $${grandUsd.toFixed(4)} USD`);
}

// =========================================================================
// SYNCHRONOUS INTERACTIONS API MODE (`--tier=flex` or `--tier=standard`)
// =========================================================================
async function callInteractionsBatch({ apiKey, model, tier, spec, items }) {
  const content = [{ type: 'text', text: buildBatchPrompt(spec, items) }];
  for (const it of items) {
    const isMap = spec.mapPages.includes(it.pageNo);
    const maxW = (it.isCover || it.isAplus) ? 1400 : (isMap ? 1300 : 1080);
    const data = await prepareJpegBase64(it.filePath, maxW);
    content.push({ type: 'image', data, mime_type: 'image/jpeg' });
  }
  const reqBody = { model, store: false, input: [{ type: 'user_input', content }] };
  if (tier === 'flex') reqBody.service_tier = 'flex';

  const backoffMs = [3000, 8000, 15000, 25000, 35000];
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        signal: AbortSignal.timeout(480000),
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
          'Api-Revision': '2026-05-20',
        },
        body: JSON.stringify(reqBody),
      });
      if (!res.ok) {
        const bodyTxt = await res.text().catch(() => '');
        const msg = `HTTP ${res.status} (${model}/${tier}): ${bodyTxt.slice(0, 360)}`;
        if ([400, 401, 403, 404].includes(res.status)) {
          throw Object.assign(new Error(msg), { fatal: true });
        }
        lastErr = new Error(msg);
        await new Promise((r) => setTimeout(r, backoffMs[attempt - 1] + Math.round(Math.random() * 1500)));
        continue;
      }
      const json = await res.json();
      const text = extractModelText(json);
      const parsed = parseJsonLoose(text);
      if (parsed && Array.isArray(parsed.pages)) {
        return { pages: parsed.pages, usage: normalizeInteractionsUsage(json.usage) };
      }
      lastErr = new Error(`Unparseable JSON from ${model}/${tier}: ${text.slice(0, 260)}`);
      await new Promise((r) => setTimeout(r, backoffMs[attempt - 1]));
    } catch (err) {
      if (err && err.fatal) throw err;
      lastErr = err;
      if (attempt < 5) await new Promise((r) => setTimeout(r, backoffMs[attempt - 1] + Math.round(Math.random() * 1500)));
    }
  }
  throw lastErr || new Error(`Vision audit failed for batch: ${items.map((x) => x.label).join(', ')}`);
}

async function runSyncInteractionsMode({ args, apiKey, targets }) {
  for (const t of targets) {
    const { itemCount, batches } = collectBookBatches(t.spec, t.dir, t.cover, t.pages, t.includeCover, args.batchSize, t.includeAplus);
    console.log(`[COLOUR-VISION] Unit=${t.unit} | Tier=${args.tier.toUpperCase()} | Model=${args.model} | ${itemCount} page(s)${t.includeCover ? ' + cover' : ''} across ${batches.length} batch(es)...`);
    const results = new Array(batches.length);
    let nextIdx = 0;
    async function worker() {
      while (true) {
        const idx = nextIdx++;
        if (idx >= batches.length) return;
        results[idx] = await callInteractionsBatch({ apiKey, model: args.model, tier: args.tier, spec: t.spec, items: batches[idx] });
      }
    }
    await Promise.all(Array.from({ length: Math.min(args.concurrency, batches.length) }, () => worker()));
    const totals = results.reduce(
      (acc, r) => ({
        input: acc.input + (r.usage?.input || 0),
        cached: acc.cached + (r.usage?.cached || 0),
        output: acc.output + (r.usage?.output || 0),
        thoughts: acc.thoughts + (r.usage?.thoughts || 0),
      }),
      { input: 0, cached: 0, output: 0, thoughts: 0 }
    );
    const s = writeReport({
      spec: t.spec,
      unit: t.unit,
      outPath: t.outPath,
      model: args.model,
      tier: args.tier,
      itemCount,
      includeCover: t.includeCover,
      totals,
      allPages: results.flatMap((r) => r.pages),
      errorCount: 0,
    });
    console.log(`[COLOUR-VISION] DONE (${t.unit}) — ${s.high} HIGH · ${s.med} MED · ${s.low} LOW | est. $${s.estUsd.toFixed(4)} -> ${t.outPath}`);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const apiKey = loadGeminiApiKey();

  const unitList = args.unit === 'all' ? UNIT_ORDER : [args.unit];
  const targets = unitList.map((u) => {
    const spec = BOOK_SPECS[u];
    const resolvedDir = args.dir || (args.dirTemplate ? path.resolve(args.dirTemplate.replace(/\{unit\}/g, u)) : spec.defaultDir);
    const resolvedCover = args.cover || (args.dirTemplate ? path.join(resolvedDir, 'kdp_wrap_cover.png') : spec.defaultCover);
    const baseOut = args.out || spec.defaultOut;
    const resolvedOut = args.outSuffix ? baseOut.replace(/\.md$/i, `${args.outSuffix}.md`) : baseOut;
    return {
      unit: u,
      spec,
      dir: resolvedDir,
      cover: resolvedCover,
      pages: args.pages || (args.targeted ? spec.targetedPages : null),
      includeCover: args.includeCover,
      includeAplus: args.includeAplus,
      outPath: resolvedOut,
    };
  });

  if (args.tier === 'batch') {
    await runBatchApiMode({ args, apiKey, targets });
  } else {
    await runSyncInteractionsMode({ args, apiKey, targets });
  }
}

main().catch((err) => {
  console.error('❌ COLOUR VISION AUDIT FAILED:', err.message || err);
  process.exit(1);
});
