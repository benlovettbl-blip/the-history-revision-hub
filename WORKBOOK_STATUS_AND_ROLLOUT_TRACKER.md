# The History Department: Workbook Perfection & Universal Rollout Tracker (2026–2027)
**Comprehensive Multi-Stage Ledger for 16-Page KS3 Gold Standard Workbooks & GCSE Master Booklets**  
*Single Source of Truth • Academic Year 2026–2027 • Maintained by Department AI Pair-Programmer*

> [!NOTE]
> - **Desktop Job Reminder & Copy-Paste Queue:** `C:\Users\fives\Desktop\WORKBOOK_UPGRADE_JOBS.md` (auto-updated after every job with Job #s `WBG-01..11` for GCSE and `WBK-01..12` for KS3).
> - **Mandatory Before/After Preview Rule:** Before upgrading ANY workbook (especially KS3 First Empire rollouts), agents MUST show the **old workbook** and pitch every **intended improvement + lesson-by-lesson Right-Page Deep Thinking Task & visual graphic** for explicit sign-off first.
> - For companion pure narrative classroom reading anthologies, see: **[`TEXTBOOK_STATUS_AND_ROLLOUT_TRACKER.md`](./TEXTBOOK_STATUS_AND_ROLLOUT_TRACKER.md)**.

---

## 🏛️ The Dec 2026 Gold Standard Workbook Specifications (Two Benchmarks)

1. **GCSE Benchmark (`Western Front / Whitechapel / Notting Hill / Weimar` Parity):**
   - **Split-Column Colour Front Cover + Automated Cover Legibility Gate (`check_overflows.cjs --strict`):** Eyes-First verified cover artwork (`object-fit: contain`), auto-sized `Lora` serif blurb (`>= 9.0pt`, `<= 52px` void), compact Exam Guide cards, and untruncated Pearson Edexcel / AQA Topic Checklist (`>= 8.8pt` / `>= 7.8pt` dense) via `getCoverAutoFitScript()`.
   - **Pure `#000000` Monochrome Interior + Single-Layer Mirrored Narrow Margins:** `@page { margin: 0 }`, `6mm` outer / `9mm` inner spine gutter, borderless open `8.5mm` ruled lines, unboxed `Mark:` labels, Stage 1 worked shorthand on KT1 Lesson 1 only, 10-term shuffled vocab grids, and 1-to-1 Section A/B source parity with Triangle Audio Tours + Provenance Notes + Page-Matched Mark Schemes.
   - **Editorial Outside Back Cover:** Horizontal `10-Q` Home Quiz QR cards, single Whole-Topic Teacher Feedback (DIRT) panel (`WWW`, `EBI`, `Pupil Green-Pen`), Six Anchor Dates to Know Cold, and Parent/Carer Hub footer (`>= 7.5pt` floor).
2. **KS3 Benchmark (`first_british_empire` `32p` Open-Cornell + Deep Thinking Prototype):**
   - **Dual-Perspective Colour Cover + Cover Legibility Gate**, **2-Page Open `8.5mm` Cornell Spreads** (`35mm` cue margin, Stage 1 worked shorthand on Enquiry 1 Page 2 only), **Topic-Led Right-Page Deep Thinking Tasks** (rotating graphics matched to each lesson's second-order concept—*always pitched & approved before compiling*), **Center-Spine Mind-Map Canvas**, and **Editorial DIRT Back Cover**.
   - *Legacy KS3 16p/20p workbooks (`medieval_england`, `the_shoah`, etc.) remain live and `0px`-overflow verified while queued in `C:\Users\fives\Desktop\WORKBOOK_UPGRADE_JOBS.md` (`WBK-02`–`WBK-12`) for staged First Empire upgrades.*

---

## 🗺️ Master Curriculum Status Matrix (All 20 Units)

### Tier 1: 🌟 Gold Standard Perfected
*Units that satisfy 100% of the Gold Standard criteria (Monochrome interior, ~8.0mm handwriting pitch, paragraph badges, zero-knowledge stems, notes spread, 0px overflow).*

| Unit ID | Key Stage | Unit Title | Workbook Script & Artifact | Status & Notes |
| :--- | :---: | :--- | :--- | :--- |
| `medieval_england` | KS3 (Y7) | Medieval England, 1066–1485 | [`scripts/render_medieval_england_workbook.cjs`](./scripts/render_medieval_england_workbook.cjs)<br>• `public/pdfs/medieval_england_pupil_workbook.pdf` | 🌟 **100% PERFECTED (GOLD STANDARD + DUAL-PATHWAY)**<br>Color covers, 118mm Bayeux plate, monochrome interior, 7.8–8.1mm line pitch, `[1.1]`–`[5.5]` para badges, zero giveaways, dedicated full-page 8m narrative account on P11 (22 lines @ 8.05mm pitch; removed crowded Part B), Dual-Pathway Living Timeline (Choice A Sketch vs Choice B 3-Branch Mind Map, P8–9 & right-page prompts), 32-line exercise notes pages, 100% `✅ OPTIMAL` audit. |
| `monarchy_religion_power` | KS3 (Y8) | Crown, Church, or Parliament (1517–1689) | [`scripts/render_monarchy_religion_power_workbook.cjs`](./scripts/render_monarchy_religion_power_workbook.cjs)<br>• `public/pdfs/monarchy_religion_power_pupil_workbook.pdf` | 🌟 **100% PERFECTED (GOLD STANDARD + DUAL-PATHWAY)**<br>Color covers, 118mm Holbein portrait with 4 Core Features & 3-Pillar Matrix, pure `#000000` monochrome interior (P2–13), 7.8mm line pitch, Dual-Pathway Living Timeline (Choice A Sketch vs Choice B Mind Map, P8–9 & right-page prompts), 32-line British exercise notes spread (P14–15), Progress Ledger & 5 QR codes (P16). 100% `✅ OPTIMAL` audit across all 16 pages. |
| `first_british_empire` | KS3 (Y8) | The First British Empire (1600–1838) | [`scripts/render_first_british_empire_workbook.cjs`](./scripts/render_first_british_empire_workbook.cjs)<br>• `public/pdfs/first_british_empire_pupil_workbook.pdf` | 🌟 **100% PERFECTED (32-PAGE 4-PAGE-PER-ENQUIRY KS3 MASTER PROTOTYPE + DIGITAL PARITY LOCKED)**<br>Single 32-page (8 folded A3 sheets) master workbook + 1-to-1 web app parity (`src/engine/ks3_thinking_lab_preview.js`, spread-aware `getWorkbookTaskAnchor` `pp. 4–5`–`pp. 28–29`, 3 selective Live Class Labs on Enq 1/4/6): Dual-Perspective Clive vs Olaudah Equiano cover diptych, pure `#000000` monochrome interior (pp. 2–31), 2-page open Cornell Note spreads per enquiry (`51` lines/enquiry; Stage 1 worked shorthand on Page 2), 7 facing Thinking Labs & 27-line Extended Judgement pages (Causal Pie, `d3-geo` Atlantic Map + 1783 *Zong* record, Ragatz vs Beckles + Spectrum, Full-Page 90° Panoramic Living Graph, 1776 Paradox Planner, 6-Card Priority Pyramid, Myth vs Reality Grid), 2-page Unit Mind-Map Synthesis Spine (pp. 30–31), and Progress Ledger & QR Hub (p. 32). `98–100% ✅ OPTIMAL` utilization, `0px` overflow, `32/32` Skia pages verified. |
| `great_war_part2` | KS3 (Y9) | The Great War: Western Front & Aftermath (1914–1919) | [`scripts/render_great_war_part2_twopage_workbook.cjs`](./scripts/render_great_war_part2_twopage_workbook.cjs)<br>• `public/pdfs/great_war_part2_pupil_workbook.pdf` | 🌟 **100% PERFECTED (GOLD STANDARD + DUAL-PATHWAY)**<br>Color covers, 108mm Sir William Orpen plate (*The Signing of Peace in the Hall of Mirrors*), pure `#000000` monochrome interior (P2–13), full-width 5-stage Verso boxes, 7.8mm line pitch, Dual-Pathway Living Timeline (Choice A Sketch vs Choice B Mind Map, P8–9 & right-page prompts), 32-line British exercise notes spread (P14–15), Progress Ledger & 5 QR codes (P16). 100% `✅ OPTIMAL` audit across all 16 pages. |
| `second_british_empire` | KS3 (Y8) | The Second British Empire (1783–1914) | [`scripts/render_second_british_empire_workbook.cjs`](./scripts/render_second_british_empire_workbook.cjs)<br>• `public/units/second_british_empire/pupil_workbook.html`<br>• `public/pdfs/second_british_empire_pupil_workbook.pdf` | 🌟 **100% PERFECTED (28-PAGE GOLD STANDARD + CONTRASTING ARTWORKS CENTREFOLD + DIGITAL PARITY)**<br>28-page (7 folded A3 sheets) master workbook + `5` per-lesson 4p PDFs + 1-to-1 web app parity (`ks3_thinking_lab_preview.js`, `workbook_page_map.js` `pp. 2–5`..`pp. 20–23`, 3 selective Live Class Labs on Enq 1/3/5, `?tour=` QR deep-links): Dual-Perspective Colour Cover (Walter Crane *Imperial Federation Map 1886* vs Indian gouache *Rani Lakshmibai at Jhansi c.1858*), Open Cornell `8.5mm` spreads via shared `render_ks3_cornell_spread.cjs` (pure `#000000` monochrome, All-5-at-Top roadmap, borderless lines, `35mm` cue, Stage 1 worked shorthand on p. 2 lines 1–3 only), 5 bespoke Thinking Labs (`causal_pie`, `weighing_pyramid`, `living_graph`, `map_and_source` w/ Africa GIS SVG & Lobengula 1888, `historiography_spectrum` Curzon vs Naoroji) + 2-PEEL & 3-Box Judgement Essays (`L3` & `L5` 1851–1914 grounded), **pp. 14–15 Sheet 7 Centrefold** (Roma *The East Offering its Riches to Britannia, 1778* vs *Bellary Madras Famine 1877 wood engraving* + Look→Listen→Compare + R2-synced Male/Female Guided Audio Tours `sbe_cf_east_riches_1778` & `sbe_cf_bellary_famine_1877`), Mind-Map Spine (`pp. 24–25`), `#000000` Synthesis Notes (`pp. 26–27`), and **v3 Home Read-Aloud Passport Back Cover (`p. 28`)** via shared `render_ks3_editorial_back_cover.cjs` (`check_overflows.cjs --strict` PASS `28/28 ✅ OPTIMAL`, `0px` overflow). |
| `industrialisation_and_empire` | KS3 (Y8) | Industrialisation, Empire & Power (1750–1900) | [`scripts/render_industrialisation_workbook.cjs`](./scripts/render_industrialisation_workbook.cjs)<br>• `public/pdfs/industrialisation_and_empire_pupil_workbook.pdf` | 🌟 **100% PERFECTED (GOLD STANDARD + DUAL-PATHWAY)**<br>Color covers, 110mm Philip James de Loutherbourg plate (*Coalbrookdale by Night*, 1801; Science Museum Object No. 1952-452) with 4 Core Features & 3-Pillar Matrix, pure `#000000` monochrome interior (P2–15), `[1.1]`–`[5.5]` decimal paragraph badges, full-width 5-stage Verso boxes, 7.8–8.2mm line pitch, Dual-Pathway Living Timeline (Choice A Sketch vs Choice B Mind Map, P8–9 & right-page prompts), 32-line British exercise notes spread (P14–15), Progress Ledger & 5 QR codes (P16). 100% `✅ OPTIMAL` audit across all 16 pages. |
| `australia` | KS3 (Y8) | The History of Australia (1770–1901) | [`scripts/render_australia_workbook.cjs`](./scripts/render_australia_workbook.cjs)<br>• `public/pdfs/australia_pupil_workbook.pdf` | 🌟 **100% PERFECTED (GOLD STANDARD + DUAL-PATHWAY)**<br>Color covers, 118mm Francis Fowkes 1788 Sydney Cove plate with 4 Core Features & 3-Pillar Matrix, pure `#000000` monochrome interior (P2–15), `[1.1]`–`[5.5]` decimal paragraph badges, full-width 5-stage Verso boxes, 7.8mm line pitch, Dual-Pathway Living Timeline (Choice A Sketch vs Choice B Mind Map, P8–9 & right-page prompts), 32-line British exercise notes spread (P14–15), Progress Ledger & 5 QR codes (P16). 100% `✅ OPTIMAL` audit across all 16 pages. |
| `the_shoah` | KS3 (Y9) | The Shoah (1933–1948) | [`scripts/render_the_shoah_workbook.cjs`](./scripts/render_the_shoah_workbook.cjs)<br>• `public/pdfs/the_shoah_pupil_workbook.pdf`<br>• [`scripts/render_standard_textbook_the_shoah.cjs`](./scripts/render_standard_textbook_the_shoah.cjs)<br>• `public/pdfs/the_shoah_textbook.pdf` | 🌟 **100% PERFECTED (GOLD STANDARD + DUAL-PATHWAY PROTOTYPE REFERENCE)**<br>20-Page Saddle-Stitch Double-Page Workbook: Color covers (pre-war Vilnius plate, 4 core features, 3-pillar decoding matrix), pure `#000000` monochrome interior (P2–17), `[1.1]`–`[7.5]` decimal paragraph anchors across 35 stages, 7.8–8.1mm handwriting pitch, bottom-docked Living Timeline task bar (0px dead gap) with Choice A (Creative Sketch with vivid visual metaphors) & Choice B (Concept Mind Map) protocol (P10–11 centrefold), 32-line British exercise notes spread (P18–19), Progress Ledger & 7 interactive QR codes (P20). Accompanied by 12-page pure narrative companion textbook (0 source boxes, 0 vocab boxes, 2-column Lora, 35-Q recall back cover). 100% `✅ OPTIMAL` audit across all 20 workbook pages and all 12 textbook pages. Zero self-testing Do Now starters. |


---

| `water_and_sanitation` | KS3 (Y7) | Water & Sanitation Through Time | [`scripts/render_water_and_sanitation_twopage_workbook.cjs`](./scripts/render_water_and_sanitation_twopage_workbook.cjs)<br>• `public/units/water_and_sanitation/pupil_workbook.html`<br>• `public/pdfs/water_and_sanitation_pupil_workbook.pdf`<br>• `public/units/water_and_sanitation/water_and_sanitation_retrieval_companion.html` | 🌟 **100% PERFECTED (28-PAGE GOLD STANDARD + CONTRASTING PAINTINGS CENTREFOLD + DIGITAL PARITY)**<br>28-page (7 folded A3 sheets) master workbook + 5 per-lesson 4p PDFs + 1-to-1 web app parity (`ks3_thinking_lab_preview.js`, `workbook_page_map.js` `pp. 2–5`..`pp. 20–23`, 2 selective Live Class Labs `AQUA`/`THAMES`, `?tour=` QR deep-links): Dual-Perspective Colour Cover (*Aquae Sulis AD 70* vs Heath *Monster Soup 1828*), Open Cornell `8.5mm` spreads via shared `render_ks3_cornell_spread.cjs` (pure `#000000` monochrome, All-5-at-Top roadmap, borderless lines, `35mm` cue, Stage 1 model on p. 2 lines 1–3 only), 5 Year 7 Thinking Labs + grounded PEEL writing (`6`-term `word_bank`), **pp. 14–15 Sheet 7 Centrefold** (Lieferinxe *Plague 1497* vs Edelfelt *Pasteur 1885* + Look→Listen→Compare + R2-synced Male/Female Guided Audio Tours `was_cf_lieferinxe_1497` & `was_cf_pasteur_1885`), Mind-Map Spine (`pp. 24–25`), Exercise Book (`pp. 26–27`), **v3 Home Read-Aloud Passport & Aligned `TARGET→WORKING BAND` Back Cover (`p. 28`)** via shared `render_ks3_editorial_back_cover.cjs` (`?school=`/`?logo=`/`?grading=` commercial customizer), and 8p Textbook Cover Legibility fix (`check_overflows.cjs --strict` PASS across 28p+8p, `0px` overflow, `98–100%` utilization). |
| `great_war` | KS3 (Y9) | Causes of the Great War (1870–1914) | [`scripts/render_great_war_twopage_workbook.cjs`](./scripts/render_great_war_twopage_workbook.cjs)<br>• `public/units/great_war/pupil_workbook.html`<br>• `public/units/great_war/great_war_retrieval_companion.html` | 🌟 **100% PERFECTED (GOLD STANDARD)**<br>16-page double-page workbook + 8-page Master Knowledge Retrieval Companion compiled and active. |
| `cold_war` | KS3 (Y9) | The Cold War (1945–1991) | `public/pdfs/cold_war_pupil_workbook.pdf`<br>• `public/pdfs/Superpower_Relations_and_Cold_War_Master_Knowledge_Retrieval_Companion.pdf` | 🌟 **100% PERFECTED (GOLD STANDARD)**<br>16-page double-page workbook + 8-page companion textbook + Master Knowledge Retrieval Companion active. |
| `post_war_britain` | KS3 (Y9) | Rights, Protest & Post-War Britain | [`scripts/render_post_war_britain_twopage_workbook.cjs`](./scripts/render_post_war_britain_twopage_workbook.cjs)<br>• `public/units/post_war_britain/pupil_workbook.html`<br>• `public/units/post_war_britain/post_war_britain_retrieval_companion.html` | 🌟 **100% PERFECTED (GOLD STANDARD)**<br>16-page double-page workbook + 8-page companion textbook + 8-page Master Knowledge Retrieval Companion active. |

---

### Tier 2: 🟢 GCSE Master Curricular Suites (Edexcel 9–1)
*GCSE units featuring individual Key Topic / Era saddle-stitch pupil workbooks (zero combined master volumes, zero `_FINAL_V17` duplicates), publisher textbooks, and Master Knowledge Retrieval Companions.*

| Unit ID | Specification Tier | Topic / Coverage | State of Workbooks & Companions |
| :--- | :--- | :--- | :--- |
| `cme_new` | Paper 2 (Conflict in Middle East) | KT1, KT2, KT3 (1945–1995) | 🌟 **100% PERFECTED (GOLDEN-TEMPLATE BENCHMARK — INDIVIDUAL BOOKLETS, 1-TO-1 ALIGNED):** `KT1` (`cme_new_pupil_workbook_KT1.pdf`, 12p, 3 lessons) + `KT2` (`cme_new_pupil_workbook_KT2.pdf`, 16p, 5 lessons) + `KT3` (`cme_new_pupil_workbook_KT3.pdf`, 12p, 3 lessons) — uncropped archival/colour covers + Edexcel PLC, 11 spreads aligned 100% 1-to-1 Stage-for-Stage with Web App & 28p Master Textbook `pp. 6–27`, zero-truncation Puppeteer gate, `110/110` verbatim 10-term vocab checklists, dead-centre Centrefold Timelines on `pp. 6–7` / `pp. 8–9`, closed-book 16-mark Mini-Mocks on `pp. 10–11` / `pp. 14–15`, Fast-Marking Back Covers on `p. 12` / `p. 16` + 3 Page-Matched Teacher Mark Schemes (`cme_new_pupil_workbook_KT1/KT2/KT3_markscheme.pdf`) + 36-page Mastery Exam Pack + Master Retrieval Companion. `99%` space utilization, `0` truncations, and `0px` overflow across all 40 pages. |
| `edexcel_medicine` | Paper 1 (Medicine & Western Front) | Medieval, Renaissance, 18th-19th, Modern, Western Front | 🟢 **COMPLETE:** 4x 20-page thematic period workbooks (Medieval, Renaissance, 18th-19th, Modern) + 28p Western Front Historic Environment = 108 physical pages total + 28p Thematic Master Companion + 8p Western Front Companion. 100% audited with 0px overflow and 99% space utilization. |
| `crime_punishment` | Paper 1 Option 10 (Crime & Punishment & Whitechapel) | KT1–KT4 (c1000–present) & KT5 Whitechapel (c1870–c1900) | 🌟 **100% PERFECTED (WESTERN FRONT BLUEPRINT PARITY — 20-LESSON PAPER 1 SUITE):** Unified 28p Master Textbook + 5×12p Era Textbooks (`KT1–KT5`) + 4×16p (`KT1–KT4`) & **20p Western-Front-Blueprint Whitechapel Workbook (`KT5`, `4p`/lesson w/ 3× Q1, 8m Q2(a) & 4-row Q2(b), `84p` Master)** + 6 Page-Matched Mark Schemes + **8 Whitechapel Workbook Audio Tours (`4` Triangle `source_tour` + `4` `written_utility_note`, R2 synced)** + 1-to-1 Digital `utility_8m.sources` & 4-row `followUpParts` + **`160/160` `causal_stepper` `so_what` takeaways** + **2 institutional pipeline dossiers (`H Division CID`, `Whitechapel Vigilance Committee`)** + 16p & 8p Retrieval Companions + 104p Mastery Exam Pack + 22p Teacher Guide + 5-Era `d3-geo` Atlas (`audit_whitechapel_workbook_parity.cjs` PASS). |
| `eee` | Paper 2 (Early Elizabethan England) | Key Topics 1, 2, 3 (1558–1588) | 🟢 **COMPLETE:** 3x 16-page physical pupil workbooks (KT1, KT2, KT3 = 48 pages total, 4 folded A3 sheets each) upgraded to CME Gold Standard (full-width 5-stage Verso boxes, 10-term shuffled spec checklists, Playfair banners) + 16-Page Master Knowledge Retrieval Companion (`eee_retrieval_companion.pdf`) + 59-Page Unified Mastery Exam Pack (`eee_mastery_pack_FULL.pdf`). 100% audited with 0px overflow and 99% space utilization. |
| `gcse_cold_war` | Paper 2 Option P4 (Superpower Relations & Cold War) | Key Topics 1, 2, 3 (1941–1991) | 🌟 **100% PERFECTED (GOLDEN-TEMPLATE BENCHMARK — STANDALONE 12-LESSON GCSE SUITE):** 3x 16-page physical pupil workbooks (`gcse_cold_war_pupil_workbook_KT1.pdf`, `KT2.pdf`, `KT3.pdf` = 48p Master, 4 folded A3 sheets each) + 3x 12-page Full-Colour Classroom Textbooks (`KT1–KT3`) + 16-Page Master Knowledge Retrieval Companion (`gcse_cold_war_retrieval_companion.pdf`, 120 Qs, `16/16p` `pdf-parse` verified) + 12 Studio-Voiced 6-Card Visual Story Sheets (`84` MP3s). Strict Paper 2 Period Study tariff (Q1 4m, Q2 8m Narrative, Q3 8m Importance), Centrefold Mind-Map Canvas on `pp. 8–9`, Cold 16m Mini-Mocks on `pp. 14–15`, `99% ✅ OPTIMAL` utilization and `0px` overflow across all 48 workbook pages and 36 textbook pages. |
| `migrants_britain` | Paper 1 Option 13 (Migrants in Britain, c800–present & Notting Hill) | Eras 1–4 + Notting Hill (c800–present) | 🌟 **100% PERFECTED (WESTERN FRONT BLUEPRINT PARITY — 20-LESSON PAPER 1 SUITE):** 5× 12-page Era Classroom Textbooks (`Medieval`, `Early Modern`, `18th–19th C.`, `Modern`, `Notting Hill`) + 4× 16p (`KT1–KT4`) & **20p Western-Front-Blueprint Notting Hill Workbook (`KT5`, `4p`/lesson w/ 3× Q1, 8m Q2(a) & 2× 4-row Q2(b), `84p` Master)** + 6 Page-Matched Mark Schemes + **8 Notting Hill Workbook Audio Tours (`4` Triangle `source_tour` + `4` `written_utility_note`, R2 synced)** + 1-to-1 Digital `utility_8m.sources` & 4-row `followUpParts` + **`37` `profile_deck` / `stepper_cards` (`126/126` takeaways)** + **2 institutional pipeline dossiers (`Notting Hill Housing Trust`, `British Black Panthers & Mangrove`)** + 24p & 8p Retrieval Companions + 63p Mastery Exam Pack + 22p Teacher Guide + 4 `d3-geo` Maps (`192` commercial-cleared rights records, `audit_notting_hill_workbook_parity.cjs` PASS). |
| `henry_viii_ministers` | Paper 2 Option B3 (Henry VIII & his Ministers, 1509–40) | Key Topics 1, 2, 3 (1509–40) | 🌟 **100% LIVE (GOLDEN-TEMPLATE BENCHMARK — PAPER 2 BOOKLET B3 SUITE):** Unified 28-page Pure Narrative Master Textbook (`henry_viii_ministers_textbook.pdf`) + 3x 12-page KT Textbooks (`KT1–KT3`) + 3x 16-page Golden-Template Pupil Workbooks (`henry_viii_ministers_pupil_workbook_KT1..KT3.pdf` + 48p Master) + 4 Page-Matched Mark Schemes + 16-Page Retrieval Companion (`henry_viii_ministers_retrieval_companion.pdf`, 120 Qs) + Mastery Exam Pack (`henry_viii_ministers_mastery_pack_FULL.pdf`, 4x 32m Booklet B3 Mocks `Q4a`/`Q4b`/`Q4c` 0 SPaG + Mark Schemes) + 13-Page Walk-In Teacher Guide & SOW (`henry_viii_ministers_scheme_of_work.pdf`) + 3-Era `d3-geo` Wolsey/Reformation/Pilgrimage Atlas. `129` commercial-cleared assets registered; Studio TTS queued in `.agents/task.md`. |
| `anglo_saxon_norman` | Paper 2 Option B1 (Anglo-Saxon & Norman England, c1060–88) | Key Topics 1, 2, 3 (c1060–88) | 🌟 **100% LIVE (GOLDEN-TEMPLATE BENCHMARK — PAPER 2 BOOKLET B1 SUITE):** Unified 28-page Pure Narrative Master Textbook (`anglo_saxon_norman_textbook.pdf`) + 3x 12-page KT Textbooks (`KT1–KT3`) + 3x 16-page Golden-Template Pupil Workbooks (`anglo_saxon_norman_pupil_workbook_KT1..KT3.pdf` + 48p Master) + 4 Page-Matched Mark Schemes + 16-Page Retrieval Companion (`anglo_saxon_norman_retrieval_companion.pdf`, 120 Qs) + Mastery Exam Pack (`anglo_saxon_norman_mastery_pack_FULL.pdf`, 4x 32m Booklet B1 Mocks `Q4a`/`Q4b`/`Q4c` 0 SPaG + Mark Schemes) + 13-Page Walk-In Teacher Guide & SOW (`anglo_saxon_norman_scheme_of_work.pdf`) + 3-Era `d3-geo` Conquest/Harrying/Domesday Atlas. `117` commercial-cleared assets registered; Studio TTS queued in `.agents/task.md`. |
| `american_west` | Paper 2 Option P3 (The American West, c1835–c1895) | Key Topics 1, 2, 3 (c1835–c1895) | 🌟 **100% PERFECTED (GOLDEN-TEMPLATE BENCHMARK — DUAL CHRONOLOGICAL & 4-STRAND THEMATIC SUITE):** Unified 28-page Pure Narrative Master Textbook (`american_west_textbook.pdf`, `97% ✅ OPTIMAL`, `0px` overflow) + 3x 12-page KT Textbooks (`KT1–KT3`) + 3x 16-page Golden-Template Pupil Workbooks (`american_west_pupil_workbook_KT1..KT3.pdf` + 48p Master, uniform `8.5mm` line pitch, multi-perspective covers, Stage 1 worked shorthand on KT1 p. 2, `99% ✅ OPTIMAL`, `0px` overflow) + 4 Page-Matched Mark Schemes + 16-Page Retrieval Companion (`american_west_retrieval_companion.pdf`, 120 Qs, `16/16p` `pdf-parse` verified) + 68-Page Mastery Exam Pack (`american_west_mastery_pack_FULL.pdf`, 4x 12p Booklet P3 Mocks + Mark Schemes) + 13-Page Walk-In Teacher Guide & SOW (`american_west_scheme_of_work.pdf`) + 3-Era Chronological `d3-geo` Frontier Atlas (`aw_frontier_atlas.js`). Studio TTS queued in `.agents/task.md`. |
| `weimar_nazi_germany` | Paper 3 Option 31 (Weimar & Nazi Germany) | Key Topics 1, 2, 3, 4 (1918–1939) | 🌟 **100% PERFECTED (PAPER 3 BLUEPRINT PARITY — 16-LESSON SUITE):** 4× 20p Gold-Standard Pupil Workbooks (`weimar_nazi_germany_pupil_workbook_KT1..KT4.pdf` + `80p` `MASTER.pdf`, `7.69 MiB`, `98% ✅ OPTIMAL`, `0px` overflow) + 5 Page-Matched Teacher Mark Schemes (`MASTER` `72p`, `3.39 MiB`), Split-Column Colour Front Covers w/ Eyes-First verified cover plates + `Lora` blurb + untruncated `1HI0/31` Topic Checklists + Cover Legibility Gate PASS, open `8.5mm` exercise-book spines (Stage 1 worked shorthand ONLY on KT1 p.4), Section B `Q3(a–d)` 1-to-1 with `WEIMAR_SECTION_B` + **8 Capstone Q3(a) Audio Tours (`56` unit tours `M:28/F:28`, R2 synced)**, **`17/17` widgets (`54/54` steps) with `takeaway`s**, **2 institutional pipeline dossiers (`SS/Gestapo Police State`, `Propaganda & Youth Machine`)**, Editorial Back Covers w/ DIRT + 6 Anchor Dates (`audit_weimar_workbook_parity.cjs` PASS) + 16p Retrieval Companion + 79p Mastery Pack. |
| `usa` | Paper 3 (The USA, 1954–1975) | Key Topics 1, 2, 3, 4 (Full Master Suite) | 🟢 **COMPLETE:** 4x 20-page physical pupil workbooks (KT1, KT2, KT3, KT4 = 80 pages total, 5 folded A3 sheets each, full-width 5-stage Verso boxes) + 48-Page Unified Mastery Exam Pack (`usa_mastery_FULL.html`, `usa_mastery_pack_FULL.pdf` = 12 folded A3 sheets) + 24-page Master Knowledge Retrieval Companion. 100% audited with 0px overflow across all 80 workbook pages and 99% space utilization. |
| `cold_war` | Paper 2 (Superpower Relations) | Cold War Full Unit | 🟢 **COMPLETE:** 20-page Gold Standard physical pupil workbook (5 folded A3 sheets) upgraded to full-width 5-stage Verso boxes (5 ruled lines, Playfair banners) + 8-page Master Companion. 100% audited with 0px overflow and 100% space utilization. |
| `ocr_persian_empire` | Cambridge OCR `J198/01` Sec A | Key Topics 1–4 (559–465 BC) | 🌟 **100% PERFECTED (FULL DIGITAL + PRINT SUITE):** 28p Master Textbook (`ocr_persian_empire_textbook.pdf`), 4× 12p Key Topic Pupil Workbooks + 48p Master (`ocr_persian_empire_pupil_workbook_KT1..KT4.pdf` + 5 Green-Quoted Mark Schemes), 16p Retrieval Companion (`120` Qs), 20p Visual Revision Guide, 24p `J198` Mastery Exam Pack, and 13p Walk-In Teacher Guide & SOW. `0px` overflow, `pdf-parse` verified. |
| `ocr_alexander` | Cambridge OCR `J198/01` Sec D | Key Topics 1–4 (356–323 BC) | 🌟 **100% PERFECTED (FULL DIGITAL + PRINT SUITE):** 28p Master Textbook (`ocr_alexander_textbook.pdf`), 4× 12p Key Topic Pupil Workbooks + 48p Master (`ocr_alexander_pupil_workbook_KT1..KT4.pdf` + 5 Green-Quoted Mark Schemes), 16p Retrieval Companion (`120` Qs), 24p Visual Revision & Prescribed Set Sources Companion, 24p `J198` Mastery Exam Pack, and 13p Walk-In Teacher Guide & SOW. `0px` overflow, `pdf-parse` verified. |
| `ocr_foundations_of_rome` | Cambridge OCR `J198/02` Sec A | Key Topics 1–4 (753–440 BC) | 🌟 **100% PERFECTED (FULL DIGITAL + PRINT SUITE):** 28p Master Textbook (`ocr_foundations_of_rome_textbook.pdf`), 4× 12p Key Topic Pupil Workbooks + 48p Master (`ocr_foundations_of_rome_pupil_workbook_KT1..KT4.pdf` + Two-Era `Q5*` Mini-Mocks + 5 Green-Quoted Mark Schemes), 16p Retrieval Companion (`120` Qs), 20p Visual Revision Guide, 24p `J198` Mastery Exam Pack, and 13p Walk-In Teacher Guide & SOW. `0px` overflow, `pdf-parse` verified. |
| `ocr_cleopatra` | Cambridge OCR `J198/02` Sec C | Key Topics 1–4 (69–30 BC) | 🌟 **100% PERFECTED (FULL DIGITAL + PRINT SUITE):** 28p Master Textbook (`ocr_cleopatra_textbook.pdf`), 4× 12p Key Topic Pupil Workbooks + 48p Master (`ocr_cleopatra_pupil_workbook_KT1..KT4.pdf` + 5 Green-Quoted Mark Schemes), 16p Retrieval Companion (`120` Qs), 24p Visual Revision & Prescribed Set Sources Companion, 24p `J198` Mastery Exam Pack, and 13p Walk-In Teacher Guide & SOW. `0px` overflow, `pdf-parse` verified. |
| `aqa_health_people` | AQA GCSE `8145/2A/A` Paper 2 Sec A | Parts 1–4 (c1000–Present) | 🌟 **100% LIVE ON MAIN (DEC 2026 GOLD-STANDARD 16-LESSON SUITE):** 4× 12p Pure Narrative Era Textbooks (`medieval`, `renaissance`, `nineteenth`, `modern`) + 4× 16p Dec 2026 Gold-Standard Era Pupil Workbooks (split-column colour covers, `#000000` interior, single-layer mirrored narrow margins, borderless `8.5mm` lines, monochrome visual/written Q1 stimuli, dedicated 2p Q4 7-factor spreads, Dec 2026 Editorial Back Covers) + 4× 6p Page-Matched Mark Schemes + 24p Retrieval Companion (`160` Qs) + 20p Guided Quick Story Pack + 3× 44m Mastery Exam Pack (`51p` merged + individual mocks w/ Gillray/Cholera/National Insurance inserts) + 17p Walk-In Teacher Guide & 21p Source Bibliography (`165` commercial-cleared assets, 4 `d3-geo` Era Atlases, `11/11` gates PASS). |
| `aqa_elizabethan_england` | AQA GCSE `8145/2B/C` Paper 2 Sec B | Parts 1–4 (c1568–1603) | 🌟 **100% LIVE ON MAIN (13-LESSON + 3× 8p HISTORIC ENVIRONMENT SUITE):** 28p Master Textbook + 3× 12p Part Textbooks (`KT1`–`KT3`) + 32p Dec 2026 Gold-Standard Pupil Workbook (`check_overflows.cjs --strict` PASS, borderless `8.5mm` lines, `Q1`–`Q3` Paper 2B tariffs) + 18p Page-Matched Mark Scheme + **3× 8p Historic Environment Site Packs (`2027` Spanish Armada, `2028` Kenilworth Castle, `2029` Burghley's Almshouses)** + 16p Retrieval Companion (`120` Qs) + 20p Guided Quick Story Pack + 3× 40m Paper 2B Mastery Exam Pack (`47p` merged, `0 SPaG`, `0 provenance` Q1) + 14p Walk-In Teacher Guide & 11p Source Bibliography (`103` commercial-cleared assets, 6 `d3-geo` SVGs, 50/50 Studio TTS + Cloudflare R2 synced). |

---

## 🪜 The KS3 Workbook Perfection Rollout Ladder (Sequence of Execution)

To systematically perfect the entire KS3 curriculum without omitting any unit:

```text
[STEP 1] ─── Year 7: Medieval England (medieval_england) ─────── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 2] ─── Year 8: Crown, Church or Parliament (monarchy_religion_power) ── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 3] ─── Year 8: The First British Empire (first_british_empire) ───────── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 4] ─── Year 9: The Great War: Western Front & Aftermath (great_war_part2) ── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 5] ─── Year 8: The Second British Empire (second_british_empire) ─────── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 6] ─── Year 8: Industrialisation, Empire & Power (industrialisation) ──── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 7] ─── Year 8: The History of Australia (australia) ──────────────────── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 8] ─── Year 9: The Shoah (the_shoah) ─────────────────────────────────── 🌟 100% PERFECTED (DUAL-PATHWAY PROTOTYPE)
   │
   ▼
[STEP 9] ─── Year 7: Water & Sanitation Through Time (water_and_sanitation) ── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 10] ── Year 9: Causes of the Great War (great_war) ────────────────────── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 11] ── Year 9: The Cold War (cold_war) ────────────────────────────────── 🌟 100% PERFECTED (DONE)
   │
   ▼
[STEP 12] ── Year 9: Rights, Protest & Post-War Britain (post_war_britain) ──── 🌟 100% PERFECTED (DONE)
```

---

## 🔔 Rollout Ledger Governance (Zero Conversational Clutter)

**Single Source of Truth:**  
Per `.agents/AGENTS.md` (*High-Signal Output Standard*), this file and `.agents/task.md` serve as the master curriculum rollout ledger—agents must **NOT** paste the "Workbook Rollout Compass" boilerplate into conversational replies unless explicitly requested:
> 🧭 **Current Curriculum State Snapshot:**  
> **GCSE Track:** Edexcel Medicine (100% Complete) 🟢 • Middle East (100% Complete) 🟢 • Weimar Germany (100% Complete) 🟢 • Early Elizabeth (100% Complete) 🟢 • USA 1954–75 (100% Complete) 🟢 • Cold War (100% Complete) 🟢  
> **KS3 Track (100% Perfected & App-Integrated):** All Key Stage 3 Units Complete in Print & Web App 🌟 (Medieval England • Crown, Church & Parliament • First British Empire • Second British Empire • Industrialisation & Empire • Australia • Causes of Great War • Great War Part 2 • The Shoah • Water & Sanitation • Post-War Britain).  

---

## 🧭 Digital Chronology Spine Rollout Ledger (Option 1: Enquiry Roadmap Standard)

### Specification Standard:
1. **Header Master Switch:** `[ ↕ Expand All / ☷ Collapse All ]` pill button adjacent to `${spineItems.length} Milestones` badge. Toggles all 5 stage drawers simultaneously.
2. **Visible Card State (Enquiry Roadmap):** Stage # badge, date, category/actor tag, stage title, and exact physical workbook **Stage Enquiry Question** in light-blue accent box (`background: #f0f9ff; border-left: 2.5px solid #0284c7;`).
3. **Collapsible Drawer (`[ ➜ Evidence & Outcome ▾ ]`):**
   - **Paragraph 1:** 1-sentence core factual narrative (*what happened*).
   - **Paragraph 2:** 1-sentence causal consequence in blue box (*➔ Consequence: [what it triggered next]*).
4. **Visual Uniformity:** All 5 stages use uniform brand blue `#0284c7` (zero green on Stage 5). Zero "Domino Link" phrase, zero "Workbook Question" phrase, zero question mark icons, zero scholarly hat footer.

### Unit-by-Unit Chronology Spine Progress:

| Unit ID | Year / Key Stage | Title | Spine Status | Exact Source of Truth & Next Action |
| :--- | :---: | :--- | :---: | :--- |
| `great_war` | Year 9 (KS3) | Causes of the Great War (1870–1914) | 🌟 **100% COMPLETE** | All 5 lessons (25 stages) populated from `public/units/great_war/pupil_workbook.html`. Rebuilt in `database.json`. |
| `cme_new` | Year 10 (GCSE) | Conflict in the Middle East (1945–1995) | 🌟 **100% COMPLETE** | All 12 lessons (60 stages) active in `data.js` and rendered via master toggle engine. |
| `great_war_part2` | Year 9 (KS3) | The Great War: Western Front & Aftermath | 🌟 **100% COMPLETE** | All 5 lessons (25 stages) populated from Option 1 enquiry roadmap standard and synchronized with workbook. |
| `second_british_empire` | Year 8 (KS3) | The Second British Empire & Imperialism | 🌟 **100% COMPLETE** | All 5 lessons (25 stages) populated from Option 1 enquiry roadmap standard and synchronized with workbook. |
| `first_british_empire` | Year 8 (KS3) | The First British Empire (1600–1783) | 🌟 **100% COMPLETE** | All 5 lessons (25 stages) populated from Option 1 enquiry roadmap standard and synchronized with workbook. |
| `monarchy_religion_power` | Year 8 (KS3) | Crown, Church, or Parliament (1517–1689) | 🌟 **100% COMPLETE** | All 5 lessons (25 stages) populated from Option 1 enquiry roadmap standard and synchronized with workbook. |
| `medieval_england` | Year 7 (KS3) | Medieval England (1066–1485) | 🌟 **100% COMPLETE** | All 5 lessons (25 stages) populated from Option 1 enquiry roadmap standard and synchronized with workbook. |
| `industrialisation_and_empire` | Year 8 (KS3) | Industrialisation, Empire & Power | 🌟 **100% COMPLETE** | All 5 lessons (25 stages) populated from Option 1 enquiry roadmap standard and synchronized with workbook. |
| `australia` | Year 8 (KS3) | The History of Australia (1770–1901) | 🌟 **100% COMPLETE** | All 5 lessons (25 stages) populated from Option 1 enquiry roadmap standard and synchronized with workbook. |
| `weimar_nazi_germany` | GCSE (Y10–11) | Weimar and Nazi Germany (1918–1939) | 🌟 **100% COMPLETE** | All 16 lessons (80 stages across KT1–KT4) 100% synchronized with Option 1 enquiry roadmap, causal domino spines, decimal paragraph badges, embedded sources, and master toggle. Full GCSE parity achieved! |
| `eee` | GCSE (Y10–11) | Early Elizabethan England (1558–1588) | 🌟 **100% COMPLETE** | All 12 lessons (60 stages across KT1–KT3) 100% synchronized with Option 1 enquiry roadmap, causal domino spines, decimal paragraph badges, embedded sources, and master toggle. Full GCSE parity achieved! |
| `usa` | GCSE (Y11) | USA 1954–75: Conflict at Home & Abroad | 🌟 **100% COMPLETE** | All 16 lessons (80 stages across KT1–KT4) 100% synchronized with Option 1 enquiry roadmap, causal domino spines, decimal paragraph badges, and 28-page master textbook. |
| `cold_war` | Year 9 (KS3) | The Cold War (1945–1991) | 🌟 **100% COMPLETE** | 16-page double-page workbook + 8-page companion textbook + Master Retrieval Companion compiled and active. |
| `the_shoah` | Year 9 (KS3) | The Shoah (Holocaust Education) | 🌟 **100% COMPLETE** | All 7 lessons (35 stages) 100% populated with Option 1 enquiry roadmap standard, decimal paragraph badges [1.1]–[7.5], dual-pathway living timeline missions, and companion narrative textbook. |
| `post_war_britain` | Year 9 (KS3) | Post-War Britain (1945–1990s) | 🌟 **100% COMPLETE** | 16-page double-page workbook + 8-page companion textbook + 8-page Master Retrieval Companion compiled and active. |
| `water_and_sanitation` | Year 7 (KS3) | Water & Sanitation Through Time | 🌟 **100% COMPLETE** | 28-page saddle-stitch Gold-Standard workbook (shared All-5-at-Top Open Cornell + v3 Home Read-Aloud & Aligned Band Back Cover + pp. 14–15 Centrefold) + 8-page Master Classroom Narrative Textbook + 5 per-lesson 4p PDFs. |
| `edexcel_medicine` | GCSE (Y10–11) | Medicine in Britain c1250–Present | 🌟 **100% COMPLETE** | All 26 lessons (130 stages across KT1–KT5) 100% synchronized with Option 1 enquiry roadmap, causal domino spines, and master toggle. Full GCSE parity achieved! |

---

## 🎨 Dual-Pathway Living Timeline Standard & Retrospective Rollout Plan

### 1. Architectural Architecture & Pedagogical Grounding
Established and validated in **The Shoah (`the_shoah`)**, the **Dual-Pathway Living Timeline Standard** resolves a crucial classroom dilemma:
* **The Problem:** Compelling all pupils to sketch or draw historical events triggers anxiety, fine-motor fatigue, and task-avoidance among neurodiverse pupils or pupils who think in structural, analytical propositions.
* **The Solution (Choice A vs Choice B):**
  - **Choice A (Visual Dual-Code):** Pupils who process visually sketch symbolic representations, chronological icons, and dates.
  - **Choice B (3-Branch Concept Mind Map / Causal Web):** Pupils who process analytically draw a central concept node branching to 3 concrete historical evidence stems.
* **The 3 Touchpoints Enforced in Code:**
  1. **Centrefold Protocol Banner (P8–9 or P10–11):** Explicit instructions for both pathways.
  2. **Centrefold Milestone Canvas Footer:** `[ Choice A: Visual Dual-Code Icon • OR • Choice B: 3-Branch Concept Mind Map ]`.
  3. **Right-Page Writing Tasks (Bottom Timeline Mission Box):** Clear binary prompt (`Choose: [A] Dual-Code: ... • OR • [B] Mind Map: node "..." branching to ..., ... & ...`).
* **Ruled Lines Gap-Free Alignment:** Ruled writing lines attach directly underneath scaffolding boxes with a 1mm margin inside a unified `gap: 2px` flex container, absorbing the full page budget (22–23 lines extended writing, 8 + 14 lines split drills) with 0px overflow and 0 dead voids.

---

### 2. Unit-by-Unit Retrospective Rollout Matrix (All KS3 Workbooks)

| Target Unit | Key Stage | Current Script | Scope of Update | Rollout Status |
| :--- | :---: | :--- | :--- | :--- |
| `the_shoah` | KS3 (Y9) | `scripts/render_the_shoah_workbook.cjs` | 10 Milestones • 7 Dual-Choice Missions • Gap-Free Lines | 🌟 **100% COMPLETE (PROTOTYPE BENCHMARK)** |
| `medieval_england` | KS3 (Y7) | `scripts/render_medieval_england_workbook.cjs` | 8 Milestones (1066–1381) • 5 Right-Page Missions • Line Spacing | 🌟 **100% COMPLETE (DUAL-PATHWAY ACTIVE)** |
| `monarchy_religion_power` | KS3 (Y8) | `scripts/render_monarchy_religion_power_workbook.cjs` | 8 Milestones (1517–1689) • 5 Right-Page Missions • Line Spacing | 🌟 **100% COMPLETE (DUAL-PATHWAY ACTIVE)** |
| `first_british_empire` | KS3 (Y8) | `scripts/render_first_british_empire_workbook.cjs` | 8 Milestones (1600–1783) • 5 Right-Page Missions • Line Spacing | 🌟 **100% COMPLETE (DUAL-PATHWAY ACTIVE)** |
| `great_war_part2` | KS3 (Y9) | `scripts/render_great_war_part2_twopage_workbook.cjs` | 8 Milestones (1914–1919) • 5 Right-Page Missions • Line Spacing | 🌟 **100% COMPLETE (DUAL-PATHWAY ACTIVE)** |
| `second_british_empire` | KS3 (Y8) | `scripts/render_second_british_empire_workbook.cjs` | 8 Milestones (1783–1914) • 5 Right-Page Missions • Line Spacing | 🌟 **100% COMPLETE (DUAL-PATHWAY ACTIVE)** |
| `industrialisation_and_empire` | KS3 (Y8) | `scripts/render_industrialisation_workbook.cjs` | 8 Milestones (1750–1900) • 5 Right-Page Missions • Line Spacing | 🌟 **100% COMPLETE (DUAL-PATHWAY ACTIVE)** |
| `australia` | KS3 (Y8) | `scripts/render_australia_workbook.cjs` | 8 Milestones (1770–1901) • 5 Right-Page Missions • Line Spacing | 🌟 **100% COMPLETE (DUAL-PATHWAY ACTIVE)** |

---

### 3. Execution Strategy: Automated Batch vs Unit-by-Unit
* **Option 1: Automated Scripted Batch Migration:** We author a dedicated Node migration script with verified historical concept nodes and 3 evidence branches for each unit's 8 milestones, update all 7 compilers in sequence, recompile HTML/PDFs, and run `audit_page_budget.cjs` to verify 0px overflow across all 112 pages in a single automated pass.
* **Option 2: Unit-by-Unit On-Demand Delivery:** We upgrade one unit at a time when directed by the teacher, enabling fine-grained visual proofing and bespoke pedagogical tuning for each individual year group.

