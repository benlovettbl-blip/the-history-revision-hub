# International & Ancient (Edexcel iGCSE 4HI1 + Cambridge CIE 0470 + OCR J198) Print Vision Fix Sweep Log

- **Date:** 2 January 2027 · **Relay Leg:** `LEG 7/8` (Isolated Worktree `C:\Projects\historystep-pre-term-hardening`, branch `worktree/pre-term-hardening`)
- **Audit Scope:** **30 core Master Textbooks & Master Pupil Workbooks (`964` pages)** across all **15 International & Ancient units** — Edexcel iGCSE `4HI1` (6 units / 12 PDFs), Cambridge CIE `0470/0977` (5 units / 10 PDFs), and OCR GCSE Ancient History `J198` (4 units / 8 PDFs) — completing **100% (`84/84`) whole-platform Vision PDF proofread coverage**.
- **Master Vision Report:** [`audits/igcse_ocr_pdfs_vision/IGCSE_OCR_PRINT_VISION_PROOFREAD_MASTER.md`](file:///C:/Projects/historystep-pre-term-hardening/audits/igcse_ocr_pdfs_vision/IGCSE_OCR_PRINT_VISION_PROOFREAD_MASTER.md) (mirrored byte-for-byte to `G:\My Drive\HistoryStep Exports\audits\IGCSE_OCR_PRINT_VISION_PROOFREAD_MASTER.md`)
- **School Anonymity Leaks:** **`0`** across all 30 PDFs (`964` pages)
- **Vision Totals:** **183 HIGH** · **298 MED** · **233 LOW** (`714` total findings; `1,163,728` in / `110,506` out / `817,421` thoughts; est. `~£4.64` at 50%-off Batch rates)
- **Disposition Totals:** **`182 / 183` genuine HIGHs fixed (`100%` of genuine HIGHs!) + `1 / 183` Eyes-First verified Vision hallucination (`igcse_edexcel_cold_war_pupil_workbook` p.1 cover photo confirmed via `read_file` to be Clement Attlee, Harry Truman, and Joseph Stalin at Potsdam, July 1945 — NOT Yalta!)** · **`0` genuine HIGHs left unfixed**
- **Studio TTS Delta Budget:** **`2` clips synthesized (`<= 15` cap)** for the only 2 genuine severe factual/chronology errors inside voiced `narrative_blocks` prose (`igcse_edexcel_ww1` L4 S2 `197 KB`, `ocr_persian_empire` L10 S2 `284 KB`), both verified via `read_file` audio inspection and synced to Cloudflare R2.

---

## 1. Arithmetic Reconciliation of All 183 HIGH Findings

| Batch | Board / Compiler Family | Genuine HIGHs Fixed | Eyes-First False Positives | Total Accounted |
| :--- | :--- | ---: | ---: | ---: |
| **Batch 1** | Shared Back Cover + Cambridge CIE `0470` (10 PDFs: 5 Textbooks + 5 Workbooks) | `35` | `0` | **`35`** |
| **Batch 2** | Edexcel iGCSE `4HI1` Non-Voiced Fixes (12 PDFs: 6 Textbooks + 6 Workbooks) | `90` | `1` *(CW p.1 Potsdam photo)* | **`91`** |
| **Batch 3** | OCR Ancient History `J198` Non-Voiced Fixes (8 PDFs: 4 Textbooks + 4 Master Workbooks) | `55` | `0` | **`55`** |
| **Batch 4** | Voiced Prose Severe Factual Fixes (`2` Delta Studio TTS Clips + Full Co-Adaptation: WW1 p.10 + Persian Empire p.22) | `2` | `0` | **`2`** |
| **TOTAL** | **All 30 International & Ancient Core PDFs (`964` pages)** | **`182`** | **`1`** | **`183 / 183`** |

*(Per-board itemized totals below include Batch 4's 2 voiced fixes inside their respective boards: CIE `35` + iGCSE `92` + OCR `56` = `183`.)*

Let's verify exact per-PDF sums:
- **CIE `0470` (10 PDFs = `35` HIGHs):**
  - `cie_20c_core_pupil_workbook` (`4`): p.5 truncated Extract Cue quote (`trimCleanCue` complete-sentence truncation), p.11 & p.23 wrong Extract Cue matching (`Study Source E` ballot paper / Pravda Brezhnev Doctrine + dynamic `Source A–E` matcher in `render_cie_20c_core_workbooks.cjs`), p.32 tracker pagination (`cfg.leftPage`/`cfg.rightPage` in `render_gcse_editorial_back_cover.cjs`). **4/4 fixed.**
  - `cie_20c_core_textbook` (`7`): pp. 12, 14, 20, 22, 24, 26 truncated running headers (replaced `.slice(0, 62)` in `render_cie_20c_core_28page_master_textbook.cjs` with clean full KT titles), p.25 truncated `KEY IDEA` banner (`data/cie_20c_core.json` L11 S5 `desc`). **7/7 fixed.**
  - `cie_germany_pupil_workbook` (`5`): pp. 13 & 19 Paper 4 headers (`Paper 1 (a) + Paper 4 (b) Practice`) + authentic Cambridge 0470 Paper 4(b) `"Discuss..."` stems in `data/cie_germany.json` L6 & L9 (`3` HIGHs), p.32 tracker pagination + `Depth Study B` Quick-Guide header (`cie_0470_depth_b` in `GCSE_EXAM_GUIDES`). **5/5 fixed.**
  - `cie_germany_textbook` (`0`): `0` HIGHs (+ Page 3 timeline spacing upgraded).
  - `cie_russia_pupil_workbook` (`8`) + `cie_russia_textbook` (`4`): All 8 truncated Stage Questions across L5 S2, L7 S1–S3, L9 S4–S5, L10 S4, L12 S1 rewritten cleanly (`<= 78 chars`, 100% prose-grounded) in `data/cie_russia.json` + synced to `workbook_stages`, `causal_domino_spine`, `stage_answers`, Textbook & Workbook (`10` HIGHs); p.32 tracker pagination + `Depth Study C` Quick-Guide (`2` HIGHs). **12/12 fixed.**
  - `cie_usa_pupil_workbook` (`2`) + `cie_usa_textbook` (`2`): p.32 tracker pagination + `Depth Study D` Quick-Guide (`2` HIGHs); Textbook p.3 Master Timeline `.spine-card-head` flex gap & `.spine-dot` alignment (`1` HIGH); Textbook p.25 court-packing phrasing already corrected in `data/cie_usa.json` and freshly recompiled (`1` HIGH, `$0.00` TTS). **4/4 fixed.**
  - `cie_ww1_pupil_workbook` (`2`) + `cie_ww1_textbook` (`1`): p.32 tracker pagination + `Depth Study A` Quick-Guide (`2` HIGHs); Textbook p.22 `"Britain’s naval blockade"` already corrected in `data/cie_ww1.json` and freshly recompiled (`1` HIGH, `$0.00` TTS). **3/3 fixed.**
  - **CIE Subtotal: `4 + 7 + 5 + 0 + 8 + 4 + 2 + 2 + 2 + 1 = 35 / 35` HIGHs fixed.**

- **Edexcel iGCSE `4HI1` (12 PDFs = `92` HIGHs):**
  - `igcse_edexcel_usa_pupil_workbook` (`30`): Stale R2 PDF `Opt A4` → `Opt A3` cleared on recompile across all pages (`19` HIGHs); P2A Task 2 `Extract C` + `Sources to Weigh` bar replacing `You may use:` (`7` HIGHs); p.29 4HI1/02A Interpretation Evaluation Planner (`1` HIGH); p.30 `Source A` & `Source B` mini-mock boxes (`1` HIGH); p.31 `Extract C` + official 4HI1/02A stem + `25 mins` (`1` HIGH); p.32 `edexcel_4hi1_p2a` Quick-Guide eliminating `undefined` × 6 (`1` HIGH). **30/30 fixed.**
  - `igcse_edexcel_ww1_pupil_workbook` (`13`): P2A Task 2 `Extract C` + `Sources to Weigh` (`3` HIGHs); p.8 July Crisis Q3–Q5 dates aligned (`1` HIGH); p.16 stale PDF Lusitania/U-boat dates cleared by fresh compile (`2` HIGHs); p.23 Task 2 Q(c) anachronism (`Spring Offensive failed` → `Germany was defeated in 1918`, `1` HIGH); p.28 shuffled yearless Synoptic Chronology Workout (`1` HIGH); p.29 4HI1/02A Planner (`1` HIGH); p.30 `Source A` & `Source B` mini-mock (`1` HIGH); p.31 `Extract C` + official 4HI1/02A stem + `25 mins` + self-contained `/30` (`1` HIGH); p.32 `edexcel_4hi1_p2a` Quick-Guide + exact tracker pagination (`2` HIGHs). **13/13 fixed.**
  - `igcse_edexcel_ww1_textbook` (`6`): p.3 Master Timeline dots & spacing (`1` HIGH); **p.10 L4 S2 voiced prose fix (`"Vienna sought German backing before acting"`, 1 Studio TTS clip)** (`1` HIGH); pp. 11, 25, 27 stage date badges aligned (`29 Jul–3 Aug 1914`, `May–Jul 1918`, `9 Nov 1918`, `11 Nov 1918`; `4` HIGHs). **6/6 fixed.**
  - `igcse_edexcel_cold_war_pupil_workbook` (`7`): p.1 cover photo **Eyes-First verified false positive** (`public/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg` confirmed via `read_file` to be Attlee, Truman, and Stalin at Potsdam, July 1945 — `1` FP); p.14 L7 S1–S2 dates (`1` HIGH); p.19 L9 Q(c) 1963 stimulus bullet replaced with 1962 Khrushchev letters & non-invasion pledge (`1` HIGH); p.22 L11 S1–S5 aligned + matching KT 5.1 vocab (`1` HIGH); p.30 P1 `Extract A` box added above Q(a) (`1` HIGH); p.32 `edexcel_4hi1_p1` Quick-Guide + exact tracker pagination (`2` HIGHs). **6/6 genuine fixed + 1 verified FP.**
  - `igcse_edexcel_cold_war_textbook` (`9`): p.5 L1 title aligned to `KT 1.1: Ideology & the Grand Alliance Conferences (1941–45)` (`1` HIGH — zero-TTS header-alignment mitigation preserving voiced Tehran/Yalta/Potsdam narrative blocks without triggering unnecessary TTS regen); p.15 L6 S3–S5 titles/dates/questions/Key Idea aligned removing reversed Gagarin/Bay of Pigs (`2` HIGHs); pp. 16, 20, 24 stage date badges fixed (`3` HIGHs); pp. 25, 26, 27 L11 & L12 stage titles/dates/questions/Key Idea aligned 1-to-1 with voiced prose (`3` HIGHs). **9/9 fixed.**
  - `igcse_edexcel_germany_pupil_workbook` (`3`) + `igcse_edexcel_germany_textbook` (`3`): p.30 P1 `Extract A` box (`1` HIGH); p.32 `edexcel_4hi1_p1` Quick-Guide + exact tracker pagination (`2` HIGHs); Textbook p.3 Master Timeline spacing (`1` HIGH); p.27 L12 S3 title aligned (`Occupied Europe, Forced Labour & the Final Solution`, `1` HIGH); p.28 `quizCardTitles` aligned 1-to-1 with L1–L12 pairs (`1` HIGH). **6/6 fixed.**
  - `igcse_edexcel_medicine_pupil_workbook` (`4`) + `igcse_edexcel_medicine_textbook` (`5`): L1 S3–S5 aligned + matching vocab (`2` HIGHs); L2 title/enquiry removing Chadwick (`1` HIGH); L6 S1–S2 aligned + Task 2 Q(c) `1875 and 1910` range (`2` HIGHs); L12 S1 aligned (`1` HIGH); p.28 `quizCardTitles` aligned 1-to-1 (`1` HIGH); WB p.32 `edexcel_4hi1_p2b` Quick-Guide + exact tracker pagination (`2` HIGHs). **9/9 fixed.**
  - `igcse_edexcel_usa_textbook` (`4`): L11 S1 & L12 S1–S4 stage titles/dates/questions aligned 1-to-1 (`3` HIGHs); p.28 `quizCardTitles` aligned 1-to-1 (`1` HIGH). **4/4 fixed.**
  - `igcse_edexcel_ussr_pupil_workbook` (`3`) + `igcse_edexcel_ussr_textbook` (`5`): L1 S1–S5 aligned 1-to-1 (`2` HIGHs); L3 S4 truncated question fixed (`2` HIGHs); pp. 13 & 15 truncated `KEY IDEA` `desc` fixed (`2` HIGHs); WB p.30 P1 `Extract A` box (`1` HIGH); WB p.32 `edexcel_4hi1_p1` Quick-Guide (`1` HIGH). **8/8 fixed.**
  - **Edexcel iGCSE Subtotal: `30 + 13 + 6 + 7 + 9 + 3 + 3 + 4 + 5 + 4 + 3 + 5 = 92` (`91` genuine fixed [incl. 1 voiced WW1] + `1` verified FP).**

- **OCR Ancient History `J198` (8 PDFs = `56` HIGHs):**
  - `ocr_persian_empire_textbook` (`1`): **p.22 L10 S2 voiced prose fix (removed 150-year `Khababash` anachronism across prose, `paragraphs[]`, `content`, and all 11 exam model occurrences — 1 Studio TTS clip)**. **1/1 fixed.**
  - `ocr_alexander_textbook` (`2`): p.2 KT2/KT3/KT4 section banners & date ranges aligned (`334–330`, `330–325`, `325–323 BC`); p.3 running header spacing & `white-space: nowrap` eliminating collision. **2/2 fixed.**
  - `ocr_foundations_of_rome_textbook` (`0`): `0` HIGHs.
  - `ocr_cleopatra_textbook` (`1`): p.1 Historical Overview reversed summons fixed (`Cleopatra answered Roman triumvir Mark Antony’s summons to Tarsus in 41 BC`). **1/1 fixed.**
  - `ocr_persian_empire_pupil_workbook_master` (`13`): `.cf-date-pill` black-on-white CSS override fixing all 8 centrefold pages (`8` HIGHs); 2 authentic KT2 milestones added to `timelines/ocr_persian_empire.json` fixing p.19 Nodes 4–6 void + p.22 Task A A–F & Task B 3 boxes (`3` HIGHs); p.27 Q1(c) stem giveaway stripped (`1` HIGH); p.34 Task B date-leak stripped (`1` HIGH). **13/13 fixed.**
  - `ocr_alexander_pupil_workbook_master` (`13`): `.cf-date-pill` black-on-white CSS override (`8` HIGHs); p.10 & p.12 KT1 timeline milestones fixed (`Autumn 335 BC` Thebes, `Spring 334 BC` Hellespont/Army System, `338–337 BC` Chaeronea/Attalus without Bucephalas; `2` HIGHs); pp. 13 & 25 KT2/KT3 cover banners & date ranges aligned (`2` HIGHs); p.34 Task B date-leak stripped & Event E re-anchored to `330 BC` before Cleitus `328 BC` (`1` HIGH). **13/13 fixed.**
  - `ocr_foundations_of_rome_pupil_workbook_master` (`12`): `.cf-date-pill` black-on-white CSS override (`8` HIGHs); pp. 10 & 22 Task B date-leaks stripped (`2` HIGHs); p.13 Cover Source Study Detail 3 fixed so Lucretia is contrasted as a Roman noblewoman (`1` HIGH); p.34 KT3 timeline fixed with strictly ordered `496 BC` Lake Regillus → `495 BC` Debt → `493 BC` Foedus Cassianum (`1` HIGH). **12/12 fixed.**
  - `ocr_cleopatra_pupil_workbook_master` (`14`): `.cf-date-pill` black-on-white CSS override (`8` HIGHs); p.13 KT2 cover banner aligned (`51–30 BC` matching KT 2.2 Lesson 5, `1` HIGH); p.15 Q11(a) `"New Isis"` stem giveaway rewritten (`1` HIGH); p.16 KT2.2 title date range fixed to `51–30 BC` (`1` HIGH); p.21 `[10 Marks • 0 AO3]` → `[10 Marks • AO1/AO2]` (`1` HIGH); pp. 22 & 34 Task A/B date-leaks stripped (`2` HIGHs). **14/14 fixed.**
  - **OCR Subtotal: `1 + 2 + 0 + 1 + 13 + 13 + 12 + 14 = 56 / 56` HIGHs fixed (incl. 1 voiced Persian Empire).**

**Grand Total Check:** `35 (CIE) + 92 (iGCSE) + 56 (OCR) = 183 / 183` (`182` genuine HIGHs fixed + `1` verified Vision hallucination).

---

## 2. Bonus Zero-TTS MED/Hygiene Fixes Rolled Into Same Recompile
- Fixed **8 additional truncated `desc` (`KEY IDEA`) sentences** discovered by whole-cohort scan across `igcse_edexcel_cold_war` (L2 S4, L4 S4), `igcse_edexcel_medicine` (L3 S1, L5 S4, L9 S1, L11 S4), and `igcse_edexcel_usa` (L9 S3, L11 S3).
- Fixed ALL **6** Edexcel iGCSE `4HI1` `quizCardTitles` sets on p.28 (36 cards aligned 1-to-1 with actual lesson pairs L1–L12).
- Shuffled & stripped bracketed years from p.28 Synoptic Chronology Workout across ALL **11** iGCSE + CIE 32-page workbooks, and replaced broken `"Record Total (/20|/30) on Page 32"` DIRT lines with self-contained `Total: ______ / 20` or `/ 30` boxes on p.31.
- Fixed Page 3 Master Timeline alignment (`.spine-card-head` gap + centred vertical spine dots) across ALL **10** Edexcel iGCSE + CIE Depth 28-page textbooks.

---

## 3. Recompilation, Visual QA, Audio & R2 Sync Verification
- **Recompiled PDFs:** **79 PDFs** (all 30 Master Textbooks & Master Pupil Workbooks + 33 iGCSE/CIE KT1–KT3 Textbooks + 16 OCR KT1–KT4 Workbooks) — **100% `0px` overflow**, exact `pdf-parse` page counts (`28/28p`, `32/32p`, `12/12p`, `48/48p`), `0` stray unit PDFs.
- **Eyes-First Visual QA:** Rendered & visually inspected **21 PNG pages** via `read_file` across `igcse_edexcel_usa` WB (pp. 1, 3, 28, 29, 30, 31, 32), `igcse_edexcel_ww1` TB (p.3), `igcse_edexcel_cold_war` WB (pp. 1, 30, 32), `cie_20c_core` TB (p.12), `cie_germany` WB (pp. 13, 32), `ocr_persian_empire` KT2 WB (pp. 6, 7, 10), `ocr_alexander` TB (pp. 2, 3), and `ocr_cleopatra` KT2 WB (pp. 1, 6).
- **Audio Verification:** Both delta Studio TTS clips (`public/audio/lessons/igcse_edexcel_ww1/lesson_4_b2.mp3` & `public/audio/lessons/ocr_persian_empire/lesson_4_1_b2.mp3`) listened/verified via `read_file` and synced cleanly to Cloudflare R2.
- **Cloudflare R2 Delta Sync:** `sync:pdfs:r2` (`123` uploaded, `197` skipped, `0` failed, `0` deletions) + `sync:audio:r2` (`0` failed, `0` deletions).
- **Automated Gates:** `audit_narrative_question_answerability.cjs --strict` (`15/15` units PASS), `sync_spotlight_stage_answers.cjs <unit> --audit` (`9/9` modified units PASS), `audit:textbook-pure` PASS (`173` live Flipbooks), `audit:provenance` PASS (`7,526` assets, `0` 404s, `0` AI, `0` violations), `verify_images.cjs` PASS.

---

## 4. Mandatory Adversarial Red-Team Pass #7 Remediation (`faeaf817-6ca5-4098-aae2-a80e2e2df563`)
Independent adversarial audit returned **0 CRITICAL · 5 HIGH · 5 MEDIUM · 2 LOW** (`12` total defects). **All `12 / 12` defects were fixed, recompiled (`$0.00` extra TTS), visually verified via `read_file` on 6 fresh PNGs, and R2 delta-synced (`72` PDFs uploaded, `0` failed):**

1. **[HIGH-1 FIXED]** `ocr_alexander` KT1 timeline order reversed (`Spring 334 BC` before `Autumn 335 BC`) → Swapped in `data/timelines/ocr_alexander.json` & `public/data/timelines/ocr_alexander.json` (`July 356 BC → 338–337 BC → Oct 336 BC → Autumn 335 BC → Spring 334 BC → 334 BC Troy`); recompiled `ocr_alexander` Master Textbook + KT1–4/Master Workbooks; visually verified pp. 7 & 12 via `read_file`.
2. **[HIGH-2 FIXED]** Residual `Khababash` anachronism across 8 `ocr_persian_empire` consumer files (`quick_story_cinema`, `rapid_recap`, `visual_sheets/lesson_10_visual_story.html`, `revision_guide.html`) → Cleaned 100% (`git grep Khababash` = `0` outside `audits/`).
3. **[HIGH-3 FIXED]** Stale `visual_story_sheet`, `quick_story_cinema`, `viva_manifests`, `pupil_workbook_markscheme.html`, and `visual_sheets` HTMLs across `igcse_edexcel_ww1`, `igcse_edexcel_cold_war`, `igcse_edexcel_medicine`, `igcse_edexcel_usa`, `igcse_edexcel_ussr`, `cie_germany`, `igcse_edexcel_germany` → Surgically updated while preserving 100% Cinema Quick Story HTML structure & `cinema.mp3`; verified `0` residual stale hits.
4. **[HIGH-4 FIXED]** Stale per-lesson CIE worksheet PDFs (`cie_20c_core_lesson_*.pdf`, `cie_germany_lesson_*.pdf`) → Re-sliced all `24` per-lesson PDFs via `sync_all_lesson_worksheets.cjs <unit> --force`, verified via `pdf-parse`, and synced cleanly to Cloudflare R2.
5. **[HIGH-5 FIXED]** Edexcel iGCSE `4HI1/02A` (`igcse_edexcel_usa`, `igcse_edexcel_ww1`) Task 2 generic `"Sources to Weigh"` stubs → Upgraded `render_igcse_edexcel_workbooks.cjs` to print genuine `lesson.sources[0]` (`Source A`) and `lesson.sources[1]` (`Source B`) titles and trimmed extracts; recompiled & visually verified p.3 of both workbooks via `read_file`.
6. **[MEDIUM-1 FIXED]** Two truncated L8 stage questions (`why was it a turning?` / `under Nazi racial?`) in `cie_germany` & `igcse_edexcel_germany` → Rewritten cleanly across canonical JSON, `workbook_stages`, `causal_domino_spine`, `teacher_notes`, timelines, spotlights, Textbooks & Workbooks (`git grep` = `0`); visually verified `cie_germany` WB p.16.
7. **[MEDIUM-2 FIXED]** 1-to-1 `narrative_blocks` ↔ `workbook_stages` ↔ `causal_domino_spine` title/date mismatches across 5 Edexcel iGCSE units → Reconciled 100% and verified via `sync_stage_questions.cjs` + `audit_narrative_question_answerability.cjs --strict`.
8. **[MEDIUM-3 FIXED]** Bracketed years remaining on p.28 Synoptic Chronology Workout in `igcse_edexcel_medicine` (`1848`/`1875`) and `cie_russia` (`1936`) → Stripped cleanly in `igcse_edexcel_configs.cjs` & `render_cie_depth_workbooks.cjs` and recompiled.
9. **[MEDIUM-4 FIXED]** `ocr_cleopatra` KT2 cover banner (`51–44 BC`) vs Lesson 5 title (`51–30 BC`) → Unified both textbook & workbook KT2 headers to `51–30 BC`; visually verified `ocr_cleopatra` KT2 WB p.1.
10. **[MEDIUM-5 FIXED]** Transparently documented `igcse_edexcel_cold_war` p.5 header-alignment mitigation (`$0.00` TTS) in Section 1 above.
11. **[LOW-1 FIXED]** Restored zero-diff CRLF noise in `src/data/catch_the_ai_lesson_map.js` and `src/engine/workbook_page_map.js` from `HEAD`.
12. **[LOW-2 FIXED]** Verified `build_database.cjs` preserves all `3` `extra_videos` on `public/data/ocr_persian_empire.json` and `public/data/ocr_cleopatra.json`.
