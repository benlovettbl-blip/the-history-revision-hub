# UK GCSE (Edexcel 1HI0 + AQA 8145) Print Vision Proofread & Fix Sweep Log

- **Date:** 2027-01-02
- **Branch / Worktree:** `worktree/pre-term-hardening` (`C:\Projects\historystep-pre-term-hardening`) — `main` untouched
- **Source Audit:** [GCSE_UK_PRINT_VISION_PROOFREAD_MASTER.md](file:///C:/Projects/historystep-pre-term-hardening/audits/gcse_uk_pdfs_vision/GCSE_UK_PRINT_VISION_PROOFREAD_MASTER.md) (`audits/gcse_uk_pdfs_vision/gcse_uk_pdfs_vision_summary.json`)
- **Audit Coverage:** **82 unaudited UK GCSE PDFs (`2,104` pages)** across all **11 AQA 8145** + **17 Edexcel 1HI0** units (`100%` / `28/28` UK GCSE coverage alongside the 11 Flagship UK GCSE PDFs previously audited in `audits/school_pdfs_vision/`)
- **School Anonymity Leaks:** **`0`** across all 2,104 pages
- **Vision Totals:** **209 HIGH** · **951 MED** · **515 LOW** (`1,675` findings; `2,505,934` in / `259,135` out / `1,913,638` thoughts, est. `~£10.70` at 50%-off Batch rates)
- **Delta Studio TTS Budget:** **15 narrative-block clips** (strictly within the `<= 15` cap in `AGENTS.md §2.1` & `protocol §2.4`). *(Note: an earlier dry-run invocation without `--lessons-only` touched 18 retired legacy 6-slide visual-sheet MP3s on `aqa_elizabethan_england`—which are unreferenced by the live Cinema Quick Story engine's intact `l01_cinema.mp3`–`l13_cinema.mp3` tracks—and 3 unchanged-text `maos_china` L4 clips; all legacy hash manifests & Cinema Quick Story HTMLs/manifests were restored to `HEAD` during Red-Team Pass #6 remediation.)*

---

## 1. Complete `HIGH` Disposition Summary (`209 / 209` Accounted For)

- **186 Non-Voiced `HIGH` Defects Fixed (`$0.00` TTS)** across shared workbook/textbook templates, exam tariffs, source pairings, SVG maps, captions, timelines, glossaries, and cover images.
- **15 Severe Exam-Critical Voiced Prose `HIGH` Defects Fixed (`15` delta Studio TTS clips)** across `data/*.json` (`aqa_health_people`, `aqa_elizabethan_england`, `aqa_power_people`, `aqa_migration_empires`, `eee`, `warfare_british_society`, `migrants_britain`, `richard_and_john`, `russia_soviet_union`, `maos_china`), synced with `timings.json` and `audio_hashes.json`.
- **8 Secondary Voiced Prose `HIGH` Nuances Logged Cleanly (Deferred — Section 4 below)** to respect the strict `<= 15` delta Studio TTS cap per leg (`AGENTS.md §2.1` & `protocol §2.4`).

---

## 2. Batch-by-Batch Verified Fixes

### Batch 1 — Edexcel Paper 2 Option B1/B2/B3/B4/P2 Workbooks (`62` HIGHs Fixed, `$0.00` TTS)
- **`scripts/components/render_gcse_editorial_back_cover.cjs` & `scripts/components/render_standard_cover.cjs` (`2` HIGHs across `eee_pupil_workbook_MASTER` [1] & `british_america_pupil_workbook_master` [1]):**
  - Upgraded `edexcel_p2_british`, `edexcel_p2_b4`, and `edexcel_p2_period` Quick-Guides + Front Cover strips to 2025+ Edexcel Paper 2 separate-booklet numbering (`Q1(a)/(b)` `2×2m` / `5 mins`, `Q2` `12m` / `18 mins`, `Q3(i)/(ii)` `16m` / `24 mins`, `0 SPaG`; Period Study `Q1(a)/(b)` `2×4m`).
  - Changed cover image clue heading to `"3 Details to Spot in This Source:"` so paintings/engravings are never mislabelled as photographs.
- **`scripts/render_anglo_saxon_norman_workbooks.cjs` (`19` HIGHs), `scripts/render_henry_viii_ministers_workbooks.cjs` (`18` HIGHs), `scripts/render_richard_and_john_workbooks.cjs` (`23` HIGHs):**
  - Added `formatQ1abStem()` eliminating the missing `1(a)` prefix, verbatim duplicate `1(b)` stem, bogus `[4 marks]` (`2+4=6m`) sum, and `/(b).` garble on Richard & John L11–L12.
  - Removed all legacy `Q4(a)`/`4(b)`/`Q4(c)` numbering in covers, workouts, and mini-mocks; aligned timings (`23 mins` for `5+18`, `29 mins` for `5+24`); corrected 16-mark Level 3 cap from `11/16` → `12/16` across all 3 workbooks (including all 4 Richard & John spreads).
  - Fixed white-on-white invisible timeline date pills in `richard_and_john` (pp. 8, 9, 24, 25, 40, 41) via `.interior-monochrome [style*="background: #ffffff"] { color: #000000 !important; }`.
  - Fixed `richard_and_john` p.17 Saladin Tithe (`Henry II introduced the Saladin Tithe in 1188`) and L12 Stage 5 date (`Nov–Dec 1216` → `May–Sep 1217`); added missing mandatory Q3 stimulus bullets to `anglo_saxon_norman` L9 and `henry_viii_ministers` L3.

### Batch 2 — Edexcel Paper 1 & Period/Depth Workbooks (`52` HIGHs Fixed, `$0.00` TTS)
- **`scripts/render_warfare_british_society_workbooks.cjs` (`21` HIGHs):**
  - Normalized KT5 Historic Environment `Source A` / `Source B` headers and `Q2(a)` / `Q2(b)(i)` stems across all 6 London WWII lessons (`12` HIGHs fixed at once, including aligning p.75 L18 `2(b)(i)` directly to June Gaida's Deptford V2 rocket source).
  - Fixed Paper 1 Section B timing math (`5 + 15 + 30 = 50 mins`), corrected Falkirk (1298) outnumbered claim (p.11) + de-duplicated KT1 Mini-Mock Q4 (p.15), replaced duplicate KT3.4 Cardwell Q4 with Balaclava Q4 (p.43), shuffled Task A Chronology events A–H and removed year leaks/overlapping ranges + corrected Childers 1881 wartime flogging (pp. 28, 44, 60), and fixed South Hallsville School date (`14 Oct 1940` → `10 Sept 1940`, p.92).
- **`scripts/render_migrants_britain_workbooks.cjs` (`11` HIGHs):**
  - Corrected `Sir James Houblon` → `Sir John Houblon` (p.28), John Blanke petition `1507` → `1510` (pp. 28, 32), cross-period Q3 comparison (p.45), Paper 1 timing math (`5 + 15 + 30 = 50 mins`, p.49), both `c1826–1900` → `c1700–c1900` stems (p.51 & Drill 2 + JSON `examiner_tip`), `Mercury warning ad` → `Uganda Argus ad` (p.58), and Mangrove Nine Old Bailey trial dates `1970` → `1971` (pp. 65, 67, 83, 84).
- **`scripts/render_maos_china_workbooks.cjs` (`5` HIGHs):**
  - Added explicit Source C provenance headers across all 4 Q3(a) Utility Labs (incl. Liu Shaoqi Jan 1962 speech on p.21); aligned L8 Q3(c) Source C to Daqing Oilfield (April 1964) so Interpretation 2 has direct source support (p.23); updated KT3 cover caption to Mao & Lin Biao reviewing Red Guards (p.25); replaced mismatched KT4 stepping-stones stream photo with verified archival Wuhan textile women workers photograph `l14_b3_wuhan_women_textile_1966.jpg` (p.37); aligned p.39 map heading to the exact cities plotted on Era Atlas 4.
- **`scripts/render_usa_twopage_workbook.cjs` & `scripts/components/usa_workbook_metadata.cjs` (`3` HIGHs):**
  - Corrected KT3 date range `1954–68` → `1954–75` (p.25), Tet Offensive `KT 3.4` → `KT 3.3` (p.27), and expanded p.39 Cartographic Reference map `max-height: 54mm` → `92mm` (`width: 100%`) for full print legibility.
- **`scripts/render_russia_twopage_workbook.cjs` & `scripts/compile_gis_russia_soviet_union.cjs` (`2` HIGHs):**
  - Corrected L2 Q2 (`March 1917 (during the February Revolution)`, p.7), upgraded `rsu_atlas_kt2_civil_war_brest_litovsk.svg` with high-contrast monochrome dot/hatch territory patterns, thick railway/offensive strokes, and the missing `Kronstadt (Mar 1921)` pin + expanded p.15 map `max-height: 92mm`, and fixed Windows NTFS uppercase `russia_soviet_union_pupil_workbook_MASTER.pdf` R2 key sync.
- **`scripts/render_spain_new_world_workbooks.cjs` (`3` HIGHs):**
  - Fixed p.19 `Question 1` → `Question 2 • Analytical Narrative`, p.37 Potosí modern photograph caption (removing false `1545` print date), and p.46 Siege of Cuzco Mind-Map (`Lima 1535` moved to left context; `Retreat to Vilcabamba` on right).
- **`scripts/render_american_west_workbooks.cjs` (`2` HIGHs):**
  - Aligned p.1 Alfred Jacob Miller caption/clues to the visible Fort Laramie interior courtyard painting and p.17 Alexander Gardner caption/clues to the visible mount (`Arapaho & Cheyenne Leaders, May 1868`).
- **`scripts/components/render_cme_golden_booklet.cjs` (`2` HIGHs):**
  - Fixed KT2 back-cover anchor dates (`Jan & May 1964` Cairo Summit vs East Jerusalem PLO founding; `Sep & Nov 1967` Khartoum 1 Sep vs UN Res 242 22 Nov).
- **`scripts/render_crime_punishment_workbooks.cjs` (`1` HIGH):**
  - Updated KT5 p.5 Booth monochrome poverty map key to explain greyscale shading bands cleanly.
- **`scripts/render_medicine_18th_19th_twopage_workbook.cjs` & `scripts/render_medicine_medieval_twopage_workbook.cjs` (`2` HIGHs):**
  - Fixed 18th–19th p.1 chronology (Simpson 1847 & Nightingale 1854–60 before Pasteur 1861 & Koch 1876–83) and removed anachronistic 17th-century Renaissance terms (`Great Plague 1665`, `Thomas Sydenham`, `Observationes Medicae`) from Medieval KT1.5 Black Death terms (p.16).

### Batch 3 — AQA Paper 1A/1B Workbooks (`14` HIGHs Fixed, `$0.00` TTS)
- **`scripts/render_aqa_america_opportunity_workbooks.cjs` (`5` HIGHs):** Added fallback `Interpretation A` / `Interpretation B` header prefixes across pp. 5, 9, 11, 15, 21.
- **`scripts/render_aqa_cold_war_workbooks.cjs` (`2` HIGHs) & `scripts/components/render_gcse_editorial_back_cover.cjs` (`1` HIGH `aqa_germany`):** Replaced duplicated Mini-Mock Q4 with a distinct 1948–49 Berlin Blockade 16m+4 SPaG essay (p.31) and replaced `text-overflow: ellipsis` on `.gbc-dense-title` with clean 2-line wrapping (eliminating all mid-word tracker truncation on p.32 of both `aqa_cold_war` and `aqa_germany`).
- **`scripts/render_aqa_conflict_asia_workbooks.cjs` + `data/aqa_conflict_asia.json` (`3` HIGHs):** Updated `renderMonochromeSourceBox()` to display both archival image AND quote text (fixing Eisenhower Falling Domino p.11 & Nguyễn Thị Bình Paris statement p.23), and re-pointed L6 Q2 from mismatched Source C photo to `Sources A and D` (Gulf of Tonkin Resolution statute, p.13).
- **`data/aqa_conflict_interwar.json` (`1` HIGH) & `data/aqa_conflict_ww1.json` (`2` HIGHs):** Fixed re-lettered Q1 source references (`interwar` L7 `Source E` → `Source D` German Foreign Ministry Oct 1933 disarmament statement; `ww1` L3 `Source B` → `Source D` 1912 *Punch* Boiling Point cartoon; `ww1` L9 `Source C` → `Source D` Wilson addressing Congress 2 Apr 1917).

### Batch 4 — AQA Paper 2A Thematic Workbooks (`23` HIGHs Fixed, `$0.00` TTS)
- **`scripts/render_aqa_migration_empires_workbooks.cjs` + `data/aqa_migration_empires.json` + `era3_expansion_empire.svg` (`13` HIGHs):**
  - Filled p.2 50% empty void with structured Pre-Unit Prior Knowledge retrieval lines and shuffled the Self-Test Date Bank across Parts 1–4.
  - Fixed `Plan & Technique` conditional (`qType` instead of `wbExam.q_num`), removing copy-pasted Q1 source-utility advice from Q2 & Q3 (Part 1 p.11, Part 2 p.11).
  - Fixed re-lettered Q1 source pointers: L3 `Source B` → `Source C` (Gerald of Wales on Ireland, Part 1 p.9), L14 `Source D` → `Source A` (Sam King Windrush testimony, Part 4 p.7), L16 `Source D` → `Source C` (EU/Westminster flags, Part 4 p.11).
  - Fixed Part 3 p.3 SVG footer (`India's Diwani (1765) & post-1783 pivot east`), Part 3 p.12 (`Kimberley diamonds & Transvaal gold`), and Part 4 p.12 (`Religion` factor replacing `Communication`; `HMT Empire Windrush (1948)` ocean liner + `1972 Ugandan Asian airlifts`).
- **`scripts/render_aqa_power_people_workbooks.cjs` + 4 `aqa_power_people` SVGs + `data/aqa_power_people.json` (`8` HIGHs):**
  - Moved `<text class="sea-lbl">NORTH SEA</text>` from `x="470" y="210"` (over Scotland) to `x="885" y="265"` (North Sea east of Britain) across all 4 era SVGs.
  - Fixed Part 1 p.5 King John seal prompt (equestrian reverse only), p.11 (`sealing Magna Carta at Runnymede`), and p.15 Rapid Recall double 8.5mm write-in lines (eliminating collapsed 2mm lines and 45% bottom void).
  - Fixed Part 2 p.2 shuffled Self-Test dates, p.5 black header bar flex gap (`gap: 10px`), p.12 removed off-spec `Chance` factor, and Part 3 p.13 (`Grey 1832, Peel 1846, Disraeli 1867, Gladstone 1871–75`).
- **`scripts/render_aqa_health_people_workbooks.cjs` (`2` HIGHs):**
  - Upgraded Medieval p.15 Q3 to genuine cross-era comparison (medieval monasteries vs nineteenth-century British towns) and stripped all 5 same-page date leaks from Modern p.12.

### Batch 5 — UK GCSE Master Textbooks Non-Voiced Metadata/Layout/Cover Fixes (`35` HIGHs Fixed, `$0.00` TTS)
- **`scripts/render_aqa_health_people_era_textbooks.cjs` (`7` HIGHs):** Replaced `.slice(0, 30)` with word-boundary `conciseRole()` across all 4 era textbooks and corrected `figIdx` so each era displays strictly period-accurate individuals (Medieval: Hippocrates, Galen, Avicenna, John of Arderne, Rhazes & Abulcasis; Renaissance: Vesalius, Paré, Harvey, Montagu, Hunter, Jenner; 19th C: Simpson, Lister, Pasteur, Koch, Snow, Bazalgette; Modern: Fleming/Florey/Chain, Franklin, Bevan, Beveridge, Gillies & McIndoe).
- **`scripts/render_aqa_america_opportunity_28page_master_textbook.cjs` (`2` HIGHs):** Fixed p.3 spine chronology (1966 Black Power before 1968 Kerner Report; 1963 Equal Pay Act before 1966 NOW).
- **`scripts/render_aqa_elizabethan_england_28page_master_textbook.cjs` (`2` HIGHs):** Aligned p.2 Directory descriptions for Parts 3.1–3.4 and fixed p.28 Q13 (`Philip II of Spain (Mary I's widower) and Robert Dudley`).
- **`scripts/render_aqa_norman_england_28page_master_textbook.cjs` (`1` HIGH):** Fixed p.3 `1099–1100` milestone (`Ranulf Flambard's Church Vacancies & Peak Fiscal Strain`).
- **`scripts/render_aqa_migration_empires_era_textbooks.cjs` (`1` HIGH):** Fixed Part 1 p.2 timeline (`loses Normandy (1204), fails at Bouvines (1214)`).
- **`scripts/render_aqa_power_people_era_textbooks.cjs` + `data/aqa_power_people.json` (`3` HIGHs):** Fixed Part 1 p.2 (`1208–1213` Papal Interdict, `Jun 1258` Provisions of Oxford) and Part 4 p.11 (`forced Labour "opt-in" dues (ending automatic opt-out)`).
- **`data/edexcel_medicine.json` & `scripts/render_medicine_master_textbook.cjs renaissance` (`1` HIGH):** Corrected Renaissance glossary `Municipal Quarantine` (`28-day` → `40-day`, matching Stage 3 prose) and recompiled `edexcel_medicine_textbook_renaissance.pdf` + Flipbook HTML.
- **`scripts/render_eee_28page_master_textbook.cjs` & `scripts/render_eee_master_textbook.cjs` (`1` HIGH):** Fixed p.3 timeline (`Nov 1583–Oct 1584` separating Throckmorton Plot from Bond of Association) and recompiled `eee_textbook.pdf`, `eee_textbook_KT1.pdf`, & `eee_textbook_KT3.pdf`.
- **`scripts/render_usa_28page_master_textbook.cjs` (`2` HIGHs):** Widened `.spine-date-badge` (`18mm` → `24mm`) & shifted `.spine-container::before` (`19.5mm` → `25.5mm`) eliminating all 5 node overlaps on p.3, and corrected Greensboro Sit-Ins date (`1960–1961`, Feb 1960).
- **`scripts/render_warfare_british_society_textbooks.cjs` (`2` HIGHs):** Separated Cardwell (1871) from Childers (1881) and ordered 15 Feb 2003 anti-war march before Mar 2003 Iraq invasion (p.3).
- **`scripts/render_migrants_britain_textbooks.cjs` + `data/migrants_britain.json` (`9` HIGHs across all 5 era textbooks):** Corrected John Kempe safe-conduct (`1331`), John Blanke petition (`1509–10`), swapped modern 2011 Liverpool Pier Head cover photo for authentic Victorian *Illustrated London News* emigrant engraving (`q09_irish_emigrants_liverpool_iln.jpg`), clarified Sancho (d. 1780) vs Equiano (Sons of Africa), added explicit `period` headers on Modern L13/L14 (`1905–Present`, `1948–Present`, `1948–1981`, `1965–1978`) and Notting Hill L20 (`1958–1971`), and corrected Mangrove Nine trial dates (`1971 Trial`, `OCT–DEC 1971`).
- **`scripts/render_american_west_28page_master_textbook.cjs` (`2` HIGHs):** Aligned all 12 p.2 Course Directory spec descriptors 1-to-1 and aligned p.8 Spread 3 Part I header to Gold Rush lawlessness.
- **`scripts/render_russia_28page_master_textbook.cjs` & `russia_soviet_union_textbook_KT3` (`1` HIGH):** Aligned p.14 Spread 06 title & Part I header to actual body text (`War Communism, Grain Requisitioning & Creation of the USSR`) and updated `russia_soviet_union_textbook_KT3.pdf` + Flipbook HTML.
- **`scripts/render_maos_china_28page_master_textbook.cjs` (`1` HIGH):** Aligned p.19 Spread 08 Part II header & Key Idea to actual body text (`Industrial Disruption, Removing Technicians & Rural Youth Exile`).
- **Arithmetic Verification:** `62 (Batch 1) + 52 (Batch 2) + 14 (Batch 3) + 23 (Batch 4) + 35 (Batch 5) = 186` non-voiced HIGHs + `15` voiced HIGHs + `8` deferred voiced nuances = **`209 / 209` HIGHs** (100% exact reconciliation).

### Batch 6 — Top 15 Severe Exam-Critical Voiced Prose Factual Errors (`15` Delta Studio TTS Clips)
1. `aqa_health_people` L4 B5: 1388 Statute of Cambridge `Edward III` → `Richard II` (`lesson_4_b5.mp3`)
2. `aqa_health_people` L8 B5: `Pasteur's Germ Theory in the 1870s` → `1861 Germ Theory and later 1879–81 vaccine work` (`lesson_8_b5.mp3`)
3. `aqa_elizabethan_england` L6 B3: `Juliet, Lady Macbeth, and Cleopatra` → `Juliet, Portia, and Rosalind` (`lesson_6_b3.mp3`)
4. `aqa_elizabethan_england` L6 B4: `Leicester's Men backed Robert Dudley` → `Robert Dudley backed Leicester's Men` (`lesson_6_b4.mp3`)
5. `aqa_power_people` L3 B3: 1263 fighting vs Jan 1264 Mise of Amiens chronology fixed (`lesson_3_b3.mp3`)
6. `aqa_power_people` L12 B5: 1900 LRC founding ordered before 1901 Taff Vale fine (`lesson_12_b5.mp3`)
7. `aqa_power_people` L15 B4: `Edward Heath's power-sharing government` & `Arthur Scargill's Yorkshire miners` → `NUM national strikes helped bring down Conservative PM Edward Heath's government in February 1974` (`lesson_15_b4.mp3`)
8. `aqa_migration_empires` L15 B4: `Exocet missiles sank HMS Sheffield and HMS Coventry inside San Carlos Water` → accurate sea/air distinction (`lesson_15_b4.mp3`)
9. `eee` L1_3 B1: `Elizabeth quietly removed her chapel crucifix` → backed down on parish churches while keeping crucifix in her Royal Chapel (`lesson_1_3_b1.mp3`)
10. `warfare_british_society` L6 B1: `Queen Elizabeth's Militia Act (1558)` → `1558 Militia Act—passed under Mary I and enforced under Elizabeth I` (`lesson_6_b1.mp3`)
11. `migrants_britain` L9 B2: Sancho (d. 1780) & Equiano (d. 1797) early abolition impact vs 1807/1833 Acts (`lesson_9_b2.mp3`)
12. `migrants_britain` L14 B4: `Ugandan-Indian worker Jayaben Desai` → `East African Asian worker Jayaben Desai` (`lesson_14_b4.mp3`)
13. `richard_and_john` L3 B5: `Richard's 1188 Saladin Tithe` → `his father Henry II's 1188 Saladin Tithe` (`lesson_3_b5.mp3`)
14. `russia_soviet_union` L3_3 B4: `Moscow Show Trials began in December 1936` → `Months after the Moscow Show Trials began in August 1936, Moscow unveiled the New Constitution of December 1936` (`lesson_3_3_b4.mp3`)
15. `maos_china` L12 B1: 1968 PLA restoration ordered before 1969 Ussuri River border clash (`lesson_12_b1.mp3`)

---

## 3. Recompilation, Visual QA & Automated Gates
- **15 / 15 Master Textbook Compilers Recompiled:** `0` failed, `0px` overflow across all pages, exact `pdf-parse` page counts.
- **25 / 25 Pupil Workbook Compilers Recompiled:** `0` failed, `0px` overflow, `98%` utilization across all pages.
- **Eyes-First Visual Verification (`read_file`):** Verified 14 recompiled PDF pages (`migrants_britain_textbook_18th_19th` p.1, `usa_textbook` p.3, `aqa_health_people_textbook_{medieval,renaissance}` p.2, `richard_and_john_pupil_workbook` pp. 3 & 8, `aqa_america_opportunity_pupil_workbook` p.5, `aqa_conflict_asia_pupil_workbook` p.11, `aqa_migration_empires_pupil_workbook_part4` p.7, `aqa_power_people_pupil_workbook_part1` pp. 3 & 15, `aqa_cold_war_pupil_workbook` p.32, `maos_china_pupil_workbook_MASTER` p.37, `usa_pupil_workbook_MASTER` p.39) — 100% resolved, zero visual regressions.
- **Audio Spot-Check (`read_file`):** Verified `aqa_health_people/lesson_4_b5.mp3` ("Richard the Second... 1388 Statute of Cambridge") and `migrants_britain/lesson_14_b4.mp3` ("East African Asian worker Jayaben Desai") — clear British Studio narration.
- **Automated Gates:** `audit:textbook-pure` PASS · `audit:provenance` PASS · `verify_images.cjs` PASS · `sync:audio:r2` & `sync:pdfs:r2` delta-synced (`0` failed, `0` deletions).

---

## 4. Remaining Untouched Secondary Voiced Prose Items (`8` items, Deferred to Respect `<= 15` TTS Cap)
Preserved intentionally without re-voicing to stay strictly within the `<= 15` clip Studio TTS budget (`AGENTS.md §2.1` & `protocol §2.4`):
1. **`gcse_cold_war_textbook_KT2` p.9 (`lesson_7` B5):** "Brezhnev's 13 August phone warning hit a brick wall. Three nights later, white-striped tanks crossed every frontier." (13 Aug → 20–21 Aug was 7 nights, not 3.)
2. **`eee_textbook` p.26 (`lesson_3_4` B2):** "107 of the colonists were soldiers and gentlemen" (conflates total 107–108 colonists with soldiers/gentlemen subset).
3. **`migrants_britain_textbook_medieval` p.6 (`lesson_2` B2):** "In 1331 he granted personal royal protection to Flemish master weaver John Kempe. Four years later, a 1337 law..." (six years, not four).
4. **`migrants_britain_textbook_early_modern` p.5 (`lesson_5` B3):** "Between 1572 and 1577 Diego... sailed from Plymouth aboard Francis Drake's Golden Hind" (joined Drake in Panama 1572, arrived Plymouth 1573, sailed Nov 1577).
5. **`british_america_textbook` p.33 (`lesson_15` B4):** Attributes `"Oh God, it is all over!"` to British taxpayers rather than PM Lord North himself.
6. **`british_america_textbook` p.35 (`lesson_16` B4):** "Britain's 1783 Paris pledge encouraging fair treatment" (it was the US Congress that pledged to recommend restoration of Loyalist property).
7. **`maos_china_28p_master_textbook` p.26 (`lesson_16` B3):** Conflates Protestant Three-Self Patriotic Movement with Catholic Patriotic Association regarding Vatican links.
8. **`aqa_power_people_textbook_part1` p.9 (`lesson_4` B2/B3):** "three flat Poll Taxes in 1377, 1379, and 1381. Charging every adult one shilling" (1379 was graduated; only 1381 was a flat 1s/12d rate).
