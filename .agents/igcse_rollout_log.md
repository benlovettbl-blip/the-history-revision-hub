# IGCSE History Rollout Log — Gate 0 + Pilot #1 (`cie_20c_core`)

**Date:** 2026-12-19  
**Brand:** HistoryStep (`historystep.co.uk`) — Independent educational resource, not affiliated with or endorsed by Cambridge International Education (`0470`/`0977`) or Pearson Edexcel (`4HI1`).  
**Git Push Status:** **LIVE ON `origin/main` & LIVE-VERIFIED** (all 11 IGCSE units deployed via `34f16de31`, hotfixed & polished via `d53c6ee88`, `b48f10a9e`, `55c1a1d76`, `2b2244238`; `70` courses / `742` lessons live on `https://historystep.co.uk`).

---

## Gate 0 — Specifications, Calibration & Wiring
- **11 Official 2027–2029 Spec JSONs** created in `public/data/specifications/` (`cie_20c_core` active; 10 remaining IGCSE units registered as `"futureOption": true`).
- **`data/specifications/spec_unit_registry.json`** updated for Cambridge `0470`/`0977` & Pearson Edexcel `4HI1`.
- **`data/calibration/examiner_memory_bank.json`** upgraded to `schema_version: 5` (7 `cie_stems`, 8 `igcse_edexcel_stems`, all `spag_marks: 0`).
- **Board/UI/Audit Wiring:** `src/engine/mobile_exam_adapter.js` (`cie_*` tariffs, zero SPaG), `src/engine/lesson_exam_practice_panel.js` (`10m -> 14m` timer), `src/engine/mock_exam_bank_data.js` (fixed static literal `import('./mock_exam_bank_cie_20c_core.js')` so Vite bundles `mock_exam_bank_cie_20c_core-BFZK0puU.js` 63.8 KB), `scripts/components/render_gcse_editorial_back_cover.cjs` (Cambridge International Education trademark notice), `src/engine/source_tour_engine.js` (`UNITS_WITH_SOURCE_TOURS` + `UNITS_WITH_OVERTURES`).

---

## Pilot #1 — `cie_20c_core` (Cambridge IGCSE 0470/0977 Option B Core, 1919–1989)

### Digital Content & Visual Assets
- **12 Lessons, 60 Narrative Blocks/Stages, 240 MCQs, 36 CIE 0470 Exam Qs, 18 Key Individuals** (16 verified commercial-cleared portraits + 2 `.kf-monogram`).
- **3-Era `d3-geo` GIS Atlases** (0 overlaps / 0 clips): Versailles & League (`1919–1936`), Hitler & War (`1935–1939`), Cold War Europe (`1945–1989`).
- **152 Verified Commercial-Cleared Rights Records** merged into `scripts/master_rights_database.json` + standalone `public/pdfs/cie_20c_core/cie_20c_core_source_bibliography.pdf` (`src/verified_pdf_manifest.js` = 2,116 PDFs).
- **Sidecars & Engine Banks:** Byte/content-identical `data/` ↔ `public/data/` pairs (`timelines`, `mindmaps`, `stage_answers`, `spec_trees`, `glossary`, `teacher_guidance`, main unit JSON) + Arena Corners, Standoffs, and Mock Exam Bank.

### Studio Audio & Immersive Media (All Synced to Cloudflare R2)
- **60/60 Lesson Narrative Blocks:** Synthesized via 50%-off Gemini Batch TTS (`British Female Historian`), acoustic sentence timings locked across all 60 blocks.
- **12 Prologues + 60 Written Sources + VSS Audio:** Synthesized via 50%-off Gemini Batch TTS & delta-synced to R2 (`183` files / `22.2 MB`, `0` failed).
- **30/30 Guided Source Tours** (`M:14 / F:16`, 12/12 lessons covered, incl. 4 new Eyes-First flagship source tours for L1/L2/L9/L10) + **100.4s Unit Overture** (Two-Voice voice stem + Lyria 3.5 instrumental score).
- **12/12 Bespoke Cinema Quick Stories** (`scripts/build_cie_20c_core_cinema.mjs`): 120 rotating Cast A/B beats, `avgWps: 10.4`, `maxSentWords: 24`, `readingAge: 14.1`, `--strict-visuals` 0 errors, stitched MP3s synced to R2 (`16` files / `20.3 MB`, `0` failed).

### 4-Tier Print Suite (All `0px` Overflow & `< 25 MiB`, Synced to R2)
| Deliverable | Pages | Size | Budget / Gate |
| :--- | :---: | :---: | :--- |
| `cie_20c_core_textbook.pdf` | 28p | 2.22 MB | `97% OPTIMAL`, `0px` overflow |
| `cie_20c_core_textbook_KT1.pdf` / `KT2` / `KT3` | 12p each | 2.19–2.33 MB | `20/20` verbatim blocks each, `0px` |
| `cie_20c_core_pupil_workbook.pdf` | 32p | 2.03 MB | `98% OPTIMAL`, `0px` overflow, Cambridge notice |
| `cie_20c_core_pupil_workbook_markscheme.pdf` | 25p | 0.56 MB | Verified |
| `cie_20c_core_retrieval_companion.pdf` + AK | 16p + 6p | 1.59 + 0.45 MB | `142 Qs`, `pdf-parse` PASS |
| `cie_20c_core_scheme_of_work.pdf` | 13p | 0.31 MB | Verified |
| 3 Mock Papers + 3 Mark Schemes + Mastery Pack FULL | 4+4 / 5+2 / 5+2 / 22p | 0.12–0.30 MB | Zero SPaG, verified |
| 12 Sliced Lesson Worksheets | 12/12 | — | `0` errors |
| `cie_20c_core_source_bibliography.pdf` | — | 1.3 MB | Registered & synced |

### Verification & Maker-Checker Results
- **Gate 1 & Gate 2 (`scripts/audit_cie_20c_core_gates.cjs`):** **13/13 PASS** (Spec Word-Lock 108 clauses / 0 gaps across Narrative, Infographic & Mind-Map; Readability 0 violations; Model Calibration **36/36**; Do Now 100%; Answerability 0 errors; Vocab Parity 0/0; Images & Layer-4 0 errors; Exam Spec-Lock 0 off-spec; Stage 5 Written Tasks PASS; Sanitization 0 issues across 30,142 files; 7/7 content-identical sidecars; 27 clean student HTMLs; 16/16 PDFs exact page counts & `< 25 MiB`).
- **Platform, Security & Hygiene:**
  - `audit_exam_strip_hygiene.cjs`: **0 errors** across 1,495 Qs / 60 units.
  - `audit_all_workbook_app_questions.cjs cie_20c_core`: **3/3 PASS**.
  - `npm run audit:security` (Staff Security + 9 API tests + UK GDPR/PECR Privacy): **100% PASS**.
  - `npm run audit:platform`: **0 errors** across 62 units / 622 lessons.
  - `audit_all_source_tours.mjs`: **`cie_20c_core` 30 tours, 12/12 lessons, 0 errors** (2 unrelated pre-existing errors remain in `ks1_great_fire_of_london` & `us_civil_rights:l2_montgomery_little_rock`, untouched per unit containment).
  - **Mobile Viewports (`dist/`):** iPhone SE (`375×667`), iPhone 14 (`390×844`), Pixel 7 (`412×915`) all **PASS** (`scrollW === innerW`, Lesson 1 verified). *(Note: `npm run audit:mobile` hit a Windows `localhost` IPv6 / Vite dev-server navigation timeout at port 3005, unrelated to `cie_20c_core`.)*
  - **Production Vite Build:** `12,449 files (< 20,000 cap)`, `0 files >= 25 MiB`, `mock_exam_bank_cie_20c_core-BFZK0puU.js` cleanly bundled.
- **Independent Subagent Reviews:**
  - `CIE 0470 Examiner Reviewer`: All flagged issues resolved (`l11_q3` splice + calibration, `l12_q2` dupe, `l12_src_c` attribution, Stresemann/Novikov/My Lai timelines, mock PDF links, trademark parity).
  - `Visual Screenshot & Layout Inspector`: Re-inspected after visual polish pass → **5/5 PASS, 0 DEFECTS**.

---

## Wave 1 Readiness
Pilot #1 (`cie_20c_core`) proves the end-to-end automated pipeline for IGCSE builds. Next wave awaiting user sign-off: **Wave 1 Units #2–#5** (Cambridge/Edexcel option depth/core units registered as `"futureOption": true` in `data/specifications/spec_unit_registry.json`).

---

## Flagship Visual Upgrade Pass (2026-12-19)
- **28p Master Textbook Cover:** Upgraded to crisp white editorial cards (`KT X.Y` teal pill, `9.1pt` bold title floored `>= 8.5pt`, `pp. X–Y`, italic serif Enquiry Question `>= 7.9pt`), `28/28 OPTIMAL`, `2.37 MB`.
- **32p Pupil Workbook Cover:** Upgraded to flagship dark gradient hero banner + QR + identity row + 2-column Brandenburg Gate documentary feature (`Look Closely` + `Class Discussion Prompt`) + grouped KT 1–6 headers + 2×2 `Zero SPaG` exam tariffs grid (`32/32 OPTIMAL`, `99%` Cover fill, `>= 7.5pt` cover legibility, `2.10 MB`).
- **All 12 Visual Story Sheets (72 cards):** Replaced mislabelled Orpen ceiling crop (`l04_banner_paris_conference_table_1919.jpg`) with `unit_cover_versailles_hall_of_mirrors_1919.jpg` across source data, `data.js`, VSS, and rights register (`cie_20c_core_source_bibliography.pdf` refreshed); switched `71` cards (`ar < 1.65` or SVG) to `mode: 'contain'` (`0` cut-off heads) + `1` wide panorama to `50% 35%`; replaced all `12` bottom-left takeaways with real 1-sentence summaries.
- **Verification & R2:** `audit_cie_20c_core_gates.cjs` **13/13 PASS**; `npm run build` clean (`12,449` files, `0` files `>= 25 MiB`); `npm run sync:pdfs:r2` (`6` uploaded, `12.6 MB`, `0` failed); direct `read_file` inspection + independent subagent re-review **5/5 PASS (0 defects)**.

---

## Wave 1 Unit #2 — `cie_germany` (Cambridge IGCSE 0470/0977 Depth Study B: Germany, 1918–45)

**Status:** **100% COMPLETE & R2-SYNCED** (`2026-12-19`) — Held cleanly locally (NO `git push`).

### Shared Parameterized CIE Depth Toolchain Proven End-to-End
- `scripts/build_cie_depth_unit.cjs` + `scripts/build_cie_depth_sidecars.cjs` (12 lessons, 60 stages, 240 MCQs, 36 CIE P1+P4 Qs, 18 key individuals, 68/72 VSS `contain` cards, 152 verified rights records, 9 sidecar/engine banks).
- `scripts/render_cie_depth_28page_textbook.cjs`, `render_cie_depth_workbooks.cjs`, `render_cie_depth_workbook_markschemes.cjs`, `generate_cie_depth_mastery_pack.cjs`, `render_cie_depth_teacher_guide.cjs`, `scripts/audit_cie_unit_gates.cjs`.

### Pre-Print Maker-Checker Examiner Fixes (All 7 Resolved)
- Patched `scripts/cie_germany_data_f12.cjs` & `f34.cjs` (67 surgical edits): fixed L12 Q18 Holocaust distractor, L2 S3 (`SPD & Trade Union General Strike Flyer`) & L12 S4 (`Weimar Reichstag Election Ballot`) source titles, L3 `"criticising"`, eliminated cartoonish distractors & parenthetical tells (`18 -> 0`) and length tells (`48 -> 1`), upgraded L3/L4/L6 ordinary voices to `>= 2/5`, swapped L12 B3 to verified `cie_germany_era_3_nazi_germany_war_1933_1945.svg` atlas & smoothed B5 ending.

### 4-Tier Flagship Print Suite (All `0px` Overflow & `< 25 MiB`, R2-Synced)
- `cie_germany_textbook.pdf`: **28/28p (`97% OPTIMAL`, `2.54 MB`)** + `KT1`/`KT2`/`KT3`: **12/12p each**.
- `cie_germany_pupil_workbook.pdf`: **32/32p (`98–99% OPTIMAL`, `2.12 MB`, Zero SPaG)** + Mark Scheme: **25p (`0.60 MB`)**.
- `cie_germany_retrieval_companion.pdf`: **16p (`1.69 MB`, 142 Qs)** + Answer Key: **6p (`0.43 MB`)**.
- Mastery Exam Pack: **Mock 1 (3p+2p MS), Mock 2 (3p+2p MS), Mock 3 P4 (3p+2p MS), FULL pack (8p)** + Teacher Guide: **13p (`0.31 MB`)** + **12/12 sliced worksheets** + Source Bibliography: **19p (`1.31 MB`)**.

### Studio Audio, Tours, Overture, Cinema & R2 Sync
- **28 Guided Source Tours** (`M:14 / F:14`, 12/12 lessons covered, 0 `cie_germany` errors) + **6-beat Unit Overture** (`104.5s`) with Lyria 3.5 period score.
- **144/144 Lesson/Source/Prologue Studio MP3s** (50%-off Batch TTS, British Male Historian) synced to R2 (`247` files / `34.7 MB`, `0` failed).
- **12/12 Bespoke Cinema Quick Stories** (120 Cast A/B beats, `avgWps: 10`, `maxSentWords: 23`, 0 v3 Clarity & `--strict-visuals` errors) synced to R2 (`12` MP3s / `18.5 MB`, `0` failed).
- `sync:pdfs:r2`: **1,187 PDFs** verified up to date in R2.

### Verification Summary
- **`scripts/audit_cie_unit_gates.cjs cie_germany`:** **13/13 PASS**.
- **`audit_exam_strip_hygiene.cjs`:** 0 errors (`1,531` Qs) · **`audit:security`:** PASS · **`audit:platform`:** 0 dupes / 0 broken / 0 cropping risks · **`verify_sanitization.cjs`:** `30,143` files, 0 issues.
- **Clean Vite Build:** `12,508` files (`< 20,000` cap), `0` files `>= 25 MiB`, `mock_exam_bank_cie_germany-*.js` bundled.
- **Direct `dist/` Mobile & Image Check:** `375×667`, `390×844`, `412×915` all `0px` overflow (`12` cards, Focus 1–4 visible); `lesson_1` & `lesson_12` **`0` broken images** (`FOCUS 3 &amp; 4` XML bug fixed).
- **Visual Inspector Subagent:** **5/5 PASS (0 defects)** → proof artifact `cie_germany_visual_proof.md`.

### Next Completed
- **Wave 1 Units #3–#5** (`cie_russia`, `cie_usa`, `cie_ww1`) completed sequentially via the autonomous relay below.

---

## Wave 1 Unit #3 — `cie_russia` (Cambridge IGCSE 0470/0977 Depth Study C: Russia, 1905–41)

**Status:** **100% COMPLETE & R2-SYNCED** (`2026-12-19`) — Held cleanly locally (NO `git push`).
- **Digital & Media:** 12 lessons, 60 stages, 240 MCQs, 36 calibrated CIE Qs; **British Female Historian** voice; Paper 4 Mock 3 compiled; 26 PDFs synced to R2 (`0` failed); L1 Visual Story Sheet title/header cleaned (`KT 1.1: Tsarist Autocracy, Society & Opposition (1905)`).
- **Print Suite:** `28/28p` Master Textbook, `32/32p` Pupil Workbook (`8 Core Terms`, `98% OPTIMAL`), `25p` Workbook MS, `16p` Retrieval Companion + `6p` AK, `13p` SOW, `12/12` worksheets, 7 Mock/MS/FULL PDFs, Source Bibliography.
- **Verification:** `audit_cie_unit_gates.cjs cie_russia` **13/13 PASS** · Clean `npm run build` (`12,632` files, `0 >= 25 MiB`) · Visual Inspector **5/5 PASS (0 defects)** → `cie_russia_visual_proof.md`.

---

## Wave 1 Unit #4 — `cie_usa` (Cambridge IGCSE 0470/0977 Depth Study D: The United States, 1919–41)

**Status:** **100% COMPLETE & R2-SYNCED** (`2026-12-19`) — Held cleanly locally (NO `git push`).
- **Digital & Media:** 12 lessons, 60 stages, 240 MCQs, 36 calibrated CIE Qs; **British Male Historian** voice; `36/36` Guided Source Tours (`M:18/F:18` + `110.8s` Overture with Lyria 3.5 score = 37 total, `0` errors); `144/144` lesson+VSS MP3s + `72/72` prologue/source MP3s + `12/12` Cinema MP3s (120 beats) synced to R2 (`12 uploaded, 0 failed` audio; `0 failed` PDFs). Fixed L1 VSS Card 4 to `/images/aqa_america_opportunity/l01_b1_ford_factory_cars.jpg` (`$0.00` TTS).
- **Verification:** `audit_cie_unit_gates.cjs cie_usa` **13/13 PASS** · workbook parity `0/0` · exam strip hygiene PASS (`1,639` Qs / `64` units) · `audit:security` + UK GDPR PASS · `verify_sanitization.cjs` `0/30,143` · `audit:platform` `0` errors · Clean `npm run build` (`12,643` files, `0 >= 25 MiB`) · `0px` mobile overflow (`375/390/412`) · Visual Inspector **5/5 PASS (0 defects)** → `cie_usa_visual_proof.md`.

---

## Wave 1 Unit #5 — `cie_ww1` (Cambridge IGCSE 0470/0977 Depth Study A: The First World War, 1914–18)

**Status:** **100% COMPLETE & R2-SYNCED** (`2026-12-19`) — Held cleanly locally (NO `git push`).
- **Digital & Media:** 12 lessons, 60 stages, 240 MCQs, 36 calibrated CIE Qs (`1914–11 November 1918` strict boundary); **British Female Historian** voice; `36/36` Guided Source Tours (`M:18/F:18` + `113.5s` Overture with Lyria 3.5 score = 37 total, `0` `cie_ww1` errors); `144/144` lesson+VSS + `72/72` prologue/source MP3s R2-synced (`256 uploaded, 0 failed`); `12/12` Cinema Quick Stories (120 beats, `avgWps: 12.3`, `maxSentWords: 18`, `readingAge: 13.2`) compiled & R2-synced (`12 uploaded, 17.1 MB, 0 failed`).
- **Eyes-First L1 Alignment (`$0.00` TTS):** Aligned `L1` `banner_caption` (French Marne tactical map), Block 3 (Russian infantry marching), Block 4 (BEF Mons/Marne), and VSS Card 6 (129th Baluchis in Flanders) across source data, JSONs, Cinema JSON, `lesson_01_visual_story.html`, and `public/database.json`.
- **Print Suite (All R2-Synced):** `28/28p` Textbook (`97% OPTIMAL`, `2.23 MB`) + `3×12p` KT booklets, `32/32p` Pupil Workbook (`98% OPTIMAL`, `2.06 MB`) + `25p` MS (`0.56 MB`), `16p` Retrieval Companion (`142` Qs, `1.63 MB`) + `6p` AK (`0.42 MB`), `13p` SOW (`0.31 MB`), `12/12` worksheets, 7 refreshed Mock/MS/FULL PDFs (`7 uploaded, 0 failed`), `19p` Source Bibliography (`1.23 MB`, `148` verified rights records).
- **Verification:** `audit_cie_unit_gates.cjs cie_ww1` **13/13 PASS** (`124` spec clauses / `0` gaps; FK `16.1` / ProseFK `15.4`, `0` violations; `36/36` calibration; `100%` Do Now/MCQ grounded; `60/60` answerability; `0/0` vocab; `0` image/Layer-4 errors; `0` off-spec stems; `0/30,143` sanitization) · Clean `npm run build` (`12,691` files, `0 >= 25 MiB`) · `0px` mobile overflow (`375/390/412`, `brokenImgs: []`) · Visual Inspector **5/5 PASS (0 defects)** → `cie_ww1_visual_proof.md`.

---

## Wave 1 Summary — 5/5 COMPLETE, R2-SYNCED & LIVE
All 5 Cambridge IGCSE (`0470`/`0977`) Wave 1 units (`cie_20c_core`, `cie_germany`, `cie_russia`, `cie_usa`, `cie_ww1`) passed **13/13 Master Quality Gates**, independent Examiner Reviews, independent **5/5 Visual Inspector sign-off (25/25 proofs PASS, 0 defects)**, **Cloudflare R2 sync (`0` failed)**, and live pupil + teacher QA on `https://historystep.co.uk`.

---

## Wave 2 Pilot #1 — `igcse_edexcel_germany` (Pearson Edexcel International GCSE 4HI1/01 Opt 3: Germany, 1918–45)

**Status:** **100% COMPLETE, 13/13 GATES PASS & R2-SYNCED** (`2026-12-19`) — Ready for Wave 2 selective push.
- **Digital & Media:** 12 lessons, 60 stages, 240 MCQs, 36 calibrated 4HI1 P1 Qs (`spag_marks: 0`), 18 key individuals; **British Male Historian** voice; `27/27` Guided Source Tours (`M:13/F:14`) + `106.9s` Two-Voice Overture with `106.8s` Lyria 3.5 score; `12/12` Cinema Quick Stories (120 beats, `18.5 MB`); `132` lesson+source MP3s verified & R2-synced (`0` failed).
- **Examiner Review (`b4354219`):** All defects resolved (`L1 Q2` German Revolution/armistice 1918, `L4 B2`/`L5 Q4` 1921 SA founder Röhm → Klintzsch/Göring, `L7 Q2` Freisler 1933–39, `L2 Q1/Q2`, `L5 Q2`, `L12` Wannsee/bombing casualties, `Sobibór`, `League of German Girls`, `build_igcse_edexcel_unit.cjs` `"some UK GCSE History exams"`).
- **Print Suite (All `< 25 MiB`, `0px` Overflow, R2-Synced):** `28/28p` Master Textbook (`2.52 MB`) + `KT1`/`KT2`/`KT3` (`12p` each), `32/32p` Pupil Workbook (`2.32 MB`) + `25p` MS (`0.67 MB`), `16p+6p` Retrieval (`1.69 + 0.44 MB`), `16/16p` Quick Story Pack (`14.92 MB`), `13p` SOW (`0.31 MB`), 3 Mocks + 3 MS (`3p` each) + `11p` FULL, `19p` Source Bibliography (`1.31 MB`), `12/12` sliced worksheets.
- **Verification:** `audit_igcse_edexcel_unit_gates.cjs igcse_edexcel_germany` **13/13 PASS** (Spec Word-Lock 44/44, Calibration 36/36, Readability 0 violations, Do Now 100%, Answerability 60/60, Vocab 0/0, Images/Layer-4 100% CLEAN, Sanitization 30,633 files / 0 issues, 7/7 sidecars, 27 clean student HTMLs) · Visual Inspector (`3b227e05`) **5/5 PASS (0 defects)** → `igcse_edexcel_germany_visual_proof.md`.

---

## Wave 2 Unit #2 — `igcse_edexcel_cold_war` (Pearson Edexcel International GCSE 4HI1/01 Opt 6: Superpower Relations, 1943–72)

**Status:** **100% COMPLETE, 13/13 GATES PASS & R2-SYNCED** (`2026-12-19`) — Ready for Wave 2 selective push.
- **Digital & Media:** 12 lessons, 60 stages, 240 MCQs, 36 calibrated 4HI1 P1 Qs (`spag_marks: 0`), 18 key individuals; **British Female Historian** voice; `34` Guided Source Tours + `114s` Lyria 3.5 Overture; `12/12` Cinema Quick Stories (120 beats, `--strict-visuals` `0` warnings); `132` unit MP3s R2-synced (`218 + 48` files, `0` failed).
- **Print Suite:** `18/18` PDFs compiled & synced to R2 (`0` failed); fixed `L9` enquiry (17w → 14w across all 3 mirror keys) and real `1941–1945` stage dates inside `L1` Workbook Verso & `lesson_01_visual_story.html` (`MAT_CARDS`/`TOUR_DATA`).
- **Verification:** `audit_igcse_edexcel_unit_gates.cjs igcse_edexcel_cold_war` **13/13 PASS** (Spec Word-Lock 35/35, Calibration 36/36, Readability 0 violations, Do Now 100%, Answerability 60/60, Vocab 0/0, Images 100% CLEAN, Exam Spec-Lock 0, Stage 5 PASS, Sanitization 30,633 files / 0 issues, 7/7 sidecars, 27 clean student HTMLs) · Visual Inspector (`3b227e05`) **5/5 PASS (0 defects)** → `igcse_edexcel_cold_war_visual_proof.md`.

---

## Wave 2 Unit #3 — `igcse_edexcel_ussr` (Pearson Edexcel International GCSE 4HI1/01 Opt 5: Dictatorship and conflict in the USSR, 1924–53)

**Status:** **100% COMPLETE, 13/13 GATES PASS & R2-SYNCED** (`2026-12-19`) — Ready for Wave 2 selective push.
- **Digital & Media:** 12 lessons, 60 stages, 240 MCQs, 36 calibrated 4HI1 P1 Qs (`spag_marks: 0`), 18 key individuals; **British Male Historian** voice; `30` Guided Source Tours + `146.4s` Lyria 3.5 Overture; `12/12` Cinema Quick Stories (120 beats, `--strict-visuals` `0` warnings); `132` unit MP3s R2-synced (`218 + 12 + 177` files, `0` failed).
- **Print Suite & Polish:** `18/18` PDFs compiled & synced to R2 (`0` failed); fixed L1 Q1/Q2/Q3 complete questions (recompiled 32p Workbook `98–99% OPTIMAL`), L1/L5/L6/L12 VSS card truncations (`sync_visual_story_sheets.cjs`), and `mobile_exam_adapter.js` `igcse_edexcel_*` tariff routing (`audit_exam_strip_hygiene.cjs` now 0 errors across 1,855 Qs / 70 units).
- **Verification:** `audit_igcse_edexcel_unit_gates.cjs igcse_edexcel_ussr` **13/13 PASS** (Spec Word-Lock 36/36, Calibration 36/36, Readability 0, Do Now 100%, Answerability 60/60, Vocab 0/0, Images 100% CLEAN, Exam Spec-Lock 0, Stage 5 PASS, Sanitization 30,633 files / 0 issues, 7/7 sidecars, 27 clean student HTMLs) · Visual Inspector (`3b227e05`) **5/5 PASS (0 defects)** → `igcse_edexcel_ussr_visual_proof.md`.

---

## Wave 2 Unit #4 — `igcse_edexcel_usa` (Pearson Edexcel International GCSE 4HI1/02 Opt A4: The USA, 1918–41)

**Status:** **100% COMPLETE, 13/13 GATES PASS & R2-SYNCED** (`2026-12-19`) — Ready for Wave 2 selective push.
- **Digital & Media:** 12 lessons, 60 stages, 240 MCQs, 36 calibrated 4HI1 P2A Qs (`spag_marks: 0`), 18 key individuals; **British Female Historian** voice; `24` Guided Source Tours + `127.0s` Lyria 3.5 Overture; `12/12` Cinema Quick Stories (120 beats); `156` MP3s (`72` lesson + `84` source) R2-synced (`171` uploaded, `0` failed).
- **Print Suite & Polish:** `18/18` PDFs compiled & synced to R2 (`0` failed); aligned `miniMockA` to L2 exact stem (`12/12` workbook-to-app parity PASS), fixed L1 Stage 1 worked cue (`1914–1929` Boom, `32/32p` Workbook `98–99% OPTIMAL`), replaced L1 VSS Card 4 atlas screenshot with Eyes-First verified `l01_b1_ford_factory_cars.jpg` and cleaned Card 1 heading (`The 1920s Economic Boom & Credit`).
- **Verification:** `audit_igcse_edexcel_unit_gates.cjs igcse_edexcel_usa` **13/13 PASS** (Spec Word-Lock 34/34, Calibration 36/36, Readability 0, Do Now 100%, Answerability 60/60, Vocab 0/0, Images 100% CLEAN, Exam Spec-Lock 0, Stage 5 PASS, Sanitization 30,633 files / 0 issues, 7/7 sidecars, 27 clean student HTMLs) · Visual Inspector (`3b227e05`) **5/5 PASS (0 defects)** → `igcse_edexcel_usa_visual_proof.md`.

---

## Wave 2 Unit #5 — `igcse_edexcel_medicine` (Pearson Edexcel International GCSE 4HI1/02 Opt B2: Changes in medicine, c1848–c1948)

**Status:** **100% COMPLETE, 13/13 GATES PASS & R2-SYNCED** (`2026-12-19`) — Ready for Wave 2 selective push.
- **Digital & Media:** 12 lessons, 60 stages, 240 MCQs, 36 calibrated 4HI1 P2B Qs (`spag_marks: 0`), 18 key individuals; **British Male Historian** voice; `34` Guided Source Tours (`M:17/F:17`) + `123.4s` Lyria 3.5 Overture; `12/12` Cinema Quick Stories (120 beats, `18.4 MB`); `132` MP3s (`72` lesson + `60` source) R2-synced (`156` uploaded, `0` failed).
- **Print Suite & Polish:** `18/18` PDFs compiled & synced to R2 (`28` uploaded, `0` failed); fixed L8 key enquiry wording (`break laissez-faire with` → `introduce ... health`), L1 Stage 1 worked cue (`1847–1860`, `32/32p` Workbook `98–99% OPTIMAL`), and L1 VSS card titles/prose (`Barriers to Progress & Miasma`, `Simpson & Chloroform`, `Opposition to Lister’s Methods`, `"opposition to his methods"`).
- **Verification:** `audit_igcse_edexcel_unit_gates.cjs igcse_edexcel_medicine` **13/13 PASS** (Spec Word-Lock 32/32, Calibration 36/36, Readability 0, Do Now 100%, Answerability 60/60, Vocab 0/0, Images 100% CLEAN, Exam Spec-Lock 0, Stage 5 PASS, Sanitization 30,633 files / 0 issues, 7/7 sidecars, 27 clean student HTMLs) · Visual Inspector (`3b227e05`) **5/5 PASS (0 defects)** → `igcse_edexcel_medicine_visual_proof.md`.

---

## Wave 2 Unit #6 — `igcse_edexcel_ww1` (Pearson Edexcel International GCSE 4HI1/02 Opt A1: The origins and course of the First World War, 1905–18)

**Status:** **100% COMPLETE, 13/13 GATES PASS & R2-SYNCED** (`2026-12-19`) — Ready for Wave 2 selective push.
- **Digital & Media:** 12 lessons, 60 stages, 240 MCQs, 36 calibrated 4HI1 P2A Qs (`spag_marks: 0`), 18 key individuals; **British Female Historian** voice; `24` Guided Source Tours (`M:12/F:12`) + `130.1s` Lyria 3.5 Overture; `12/12` Cinema Quick Stories (120 beats, `18.6 MB`); `156` MP3s (`72` lesson + `84` source) R2-synced (`148 + 12` uploaded, `0` failed).
- **Print Suite & Polish:** `18/18` PDFs compiled & synced to R2 (`28` uploaded, `0` failed); fixed L1 Stage 1 worked cue (`1905–1914`, `32/32p` Workbook `98–99% OPTIMAL`), replaced L1 VSS Card 5 atlas SVG with Eyes-First verified Berlin Conference engraving `l02_src_b_berlin_colonial.jpg`, and tightened C1/C6 headings (`The Alliance System (1905–14)`, `Local Crises Turned Global`).
- **Verification:** `audit_igcse_edexcel_unit_gates.cjs igcse_edexcel_ww1` **13/13 PASS** (Spec Word-Lock 26/26, Calibration 36/36, Readability 0, Do Now 100%, Answerability 60/60, Vocab 0/0, Images 100% CLEAN, Exam Spec-Lock 0, Stage 5 PASS, Sanitization 30,633 files / 0 issues, 7/7 sidecars, 27 clean student HTMLs) · Visual Inspector (`3b227e05`) **5/5 PASS (0 defects)** → `igcse_edexcel_ww1_visual_proof.md`.

---

## Wave 2 Summary — 6/6 COMPLETE, R2-SYNCED & LIVE
All 6 Pearson Edexcel International GCSE (`4HI1`) Wave 2 units (`igcse_edexcel_germany`, `igcse_edexcel_cold_war`, `igcse_edexcel_ussr`, `igcse_edexcel_usa`, `igcse_edexcel_medicine`, `igcse_edexcel_ww1`) passed **13/13 Master Quality Gates (78/78)**, independent Examiner Reviews (`b4354219`), independent **5/5 Visual Inspector sign-off (30/30 proofs PASS, 0 defects)**, **108/108 R2 PDFs (`0` failed)**, and full Studio Media (`72` Cinema Quick Stories, `163` Source Tours, `6` Lyria 3.5 Overtures, `840+` MP3s). Deployed live (`34f16de31`, `d53c6ee88`, `b48f10a9e`, `55c1a1d76`, `2b2244238`) and verified across both pupil and teacher perspectives (`70` courses / `742` lessons).
