# HistoryStep Primary (KS2 & KS1) School-Print Vision Fix Sweep Log

- **Date:** 2027-01-01
- **Branch / Worktree:** `worktree/credit-upgrades` (`C:\Projects\historystep-credit-upgrades` — main checkout `C:\Projects\historystep` untouched)
- **Source Proofread:** [`PRIMARY_PRINT_VISION_PROOFREAD_MASTER.md`](file:///C:/Projects/historystep-credit-upgrades/audits/primary_pdfs_vision/PRIMARY_PRINT_VISION_PROOFREAD_MASTER.md) (`54` PDFs / `624` pages — `80 HIGH · 240 MED · 97 LOW`, `0` school-anonymity leaks, `1` safeguarding flag)
- **Studio TTS Spend:** **`£0.00`** (zero edits to voiced `narrative_blocks[].text` / `content` in `data/ks2_*.json` or `data/ks1_*.json`)
- **Audio-Order Safety:** Zero reordering of `lesson.sources[]` in any KS2 dataset (protected `public/audio/sources/ks2_*` and `public/data/source_tours/ks2_*.json`)

---

## 1. Outcome Summary

- **`80 / 80` (`100%`) `HIGH`-severity defects resolved**, including:
  - **`1 / 1` KS1 safeguarding defect** (`ks1_toys_homes_seaside_floorbook_topic_pack` p. 1 unclothed baby stereograph replaced with clothed Victorian baby portrait `baby_photo.jpg` across live data, mirrors, AND `scripts/build_ks1_toys_homes_seaside_unit.cjs`).
  - **Systemic KS2 `Source A` mismatch root cause eliminated** in `scripts/components/ks2_worksheet_engine.cjs` via explicit `task1.source_id` / `task1.source_ids` binding + `Source A:` / `Source B:` caption relabelling (`forceRelabel` triggers `formatSourceNoteHtml` fallback notes), wired across all **11 affected KS2 units**.
  - **All KS1 & KS2 layout, map, SVG, quiz-giveaway, fact, caption, and UK-spelling fixes** applied at source/compiler level so future rebuilds stay clean.
- **Deliverables recompiled (`0px` overflow verified):**
  - **12 / 12 KS2 Illustrated Textbooks (`204p`)** — all 5 v4 gates PASS (`0px` overflow).
  - **12 / 12 KS2 Pupil Workbooks (`204p`) + 77 loose worksheets** — `0px` overflow, `build_ks2_workbook_tasks_data.cjs` (`77/77`), `audit_ks2_workbook_tasks.cjs` (`12/12` units, `77/77` lessons PASS), `audit_ks2_worksheets.cjs` (`77/77` PASS).
  - **6 / 6 KS1 Unit Suites (`36` deliverables: `30` core print PDFs + `6` Carpet Slide PPTX decks)** — all `0px` overflow, exact page counts.
- **Commercial Provenance & Rights Register:**
  - `13` new Wikimedia Commons / museum Open Access entries registered in `scripts/master_rights_database.json` (`92` units, `9,986` total sources) + `5` `scripts/ks1_*_verified_assets.json` manifests; `generate_rights_register_pdf.cjs` & `build_database.cjs` rebuilt.
  - `asset_path` entries normalized from `public/units/...` to `/units/...` → **`npm run audit:provenance` 100% PASS** (`7,522` assets audited, `0` 404s, `0` missing provenance, `0` AI/synthetic artifacts, `0` commercial IP violations).
- **Cloudflare R2 Sync:** `node scripts/sync_pdfs_to_r2.mjs` → **`241` uploaded, `243` unchanged/skipped, `0` failed, `0` deletions** (`15.2s`).
- **Sanitization Cleanup:** Removed literal example school name from prompt text in `scripts/audit_primary_pdfs_vision.mjs:225`.

---

## 2. Shared Compiler & Root-Cause Engine Fixes

| File | Fix Applied |
| :--- | :--- |
| `scripts/components/ks2_worksheet_engine.cjs` | Added `task1.source_id` / `task1.source_ids` resolution and `Source A:` / `Source B:` caption relabelling without touching `lesson.sources[]` order; fixes ~22 `HIGH` mismatches across 11 KS2 units. |
| `scripts/components/render_ks1_unit_suite.cjs` | Auto-hid duplicate `.sort-hdr` clue thumbnails (eliminating answer giveaways), applied `object-position: center top` for portraits, resized `.sort-col` (`112mm`) & `.sort-chip` (`26mm`) so 3 cut-out chips fit cleanly per column, resized `.tl-slot` (`45mm`) & `.tl-card` (`32mm`), balanced KO p. 6 `.stem-card` (`flex: 1`) and Storybook p. 16 Back Cover (`justify-content: space-evenly`), corrected `cozy` → `cosy`. |
| `scripts/components/ks2_svgs_wave2a.cjs` & `ks2_svgs_wave2c.cjs` | Wrapped/repositioned Stone Age L3/L4/L5 and Egypt L4/L6 SVG labels (clearing clipping on `Hussein Abd el-Rassul`, `Days 41–70`, and `CONNECTED BRONZE AGE BRITAIN`); fixed `Philips` → `Phillips`. |
| `scripts/components/ks2_illustrated_textbook_engine.cjs` | Aligned Stone Age `c. 850,000 BC` chronology and p. 12 cross-reference (`Q6`). |
| `scripts/render_ks2_world_units_print_suite.cjs` | Fixed UK spelling (`toward`→`towards`), `Kukulcán` diacritic, `Match Each Clue Group`, `the Kingdom of Benin`, `learning feels hard`, and **Benin L1 `Royal Blade Clue`** (replacing stale terracotta head clue with leaf-shaped ceremonial iron `eben` swords). |
| `scripts/render_ks2_stone_age_print_suite.cjs` & `render_ks2_romans_print_suite.cjs` | Fixed print starters, clues, and UK spelling (`Deir el-Bahri`, `Dun-ses Cap`, `Al-go-ri-thm`, etc.). |
| `scripts/render_ks2_ww2_worksheets.cjs` & `scripts/ks2_ww2_worksheets_spec.json` | Cleared all `6/6` p. 25–26 quiz giveaways (`Mission 02/05/07/09`, Q35 no `Enigma`, Q43 no `Calgarth`), aligned p. 11 Winton Source B to 1938 arrival photo, `Hotel Alcron` → `Hotel Šroubek`, `"Canary Girls"` wording, L09 `1939–1945`, Hut 8 giveaway removed from L09 Task 4, L02 postcard starter fixed to first-person `"Dear Mum and Dad..."`, and widened `.artifact-detective-grid.is-map` (`74mm 1fr`, `height: 42mm`) on Lessons 2 & 4 (`evacuation_map_ks2_pupil.svg` & `kindertransport_route_map.svg`) so `KENT` and all UK labels read sharply with `0px` overflow. |
| `scripts/build_ks1_toys_homes_seaside_unit.cjs` | Replaced `baby_stereograph.jpg` → `baby_photo.jpg` (lines 220 & 895) so future unit rebuilds cannot reintroduce the safeguarding asset. |
| `scripts/build_ks1_great_fire_causes_plate.cjs` | Stripped raw `(CC BY-SA 4.0)` / `(Public Domain)` credit strings printed inside `great_fire_three_causes_plate.png`. |
| `scripts/components/ks2_units/ks2_*.cjs` | Updated `ks2_ww2.cjs` (RAF Uxbridge siren, stripped `IWM TR 1693`, `women_aircraft_workers_ww2.jpg` `contain`, `1939–1945`, `Civil Defence`, `Martin Blake` / `Bill Barazetti`, `Aug–Sept 1939` / `1933–Aug 1939`, removed unintroduced `Vera` from L4 map prompt), `ks2_kingdom_of_benin.cjs` (`containImages` for brass waist pendant so faces/crowns remain uncropped), `ks2_crime_and_punishment.cjs` (silver penny + `transport ships`), `ks2_early_islamic_baghdad.cjs` (`Trans-la-tion`, `Dhow`), `ks2_victorian_britain.cjs` (Clifton Bridge + Babbage Engine + 1897 Diamond Jubilee `60` vs `63` yrs). |
| `public/units/ks2_ww2/assets/evacuation_map_ks2_pupil.svg` + `.png` | Enlarged labels (`14→20`, `11.6→15.5`), moved `Birmingham` (`692, 622`) clear of Norfolk & East Anglia, nudged `Sheffield` (`706, 548`), and added **`KENT`** (`882, 706`). |

---

## 3. Commercial-Cleared Assets Added, Reused, or Cropped (Eyes-First Verified)

- **New Wikimedia Commons / Open Access downloads (`<=1280px` JPEG q86, all inspected via `read_file`):**
  1. `ks1_local_history_doorstep/assets/postbox_cypher_closeup.jpg` (PD) — crisp `EIIR` cypher close-up (Card 4 kept `postbox_ciiir.jpg` for `CIIIR`).
  2. `ks1_local_history_doorstep/assets/modern_primary_school_uk.jpg` (CC BY-SA 2.0) — contemporary UK primary school.
  3. `ks1_toys_homes_seaside/assets/lego_interlocking_bricks.jpg` (CC BY-SA 2.0) — plastic interlocking bricks.
  4. `ks1_toys_homes_seaside/assets/washboard_authentic_wood_metal.jpg` (CC BY-SA 2.0) — historical wooden/metal washboard.
  5. `ks1_toys_homes_seaside/assets/rotary_phone_gpo_706.jpg` (CC BY-SA 3.0) — green 1960s GPO 706 `"DIAL 999"` rotary phone.
  6. `ks1_toys_homes_seaside/assets/tablet_hands_real.jpg` (CC0) — modern tablet.
  7. `ks1_nurses_who_changed_history/assets/selimiye_barracks_clean.jpg` (CC BY-SA 2.0) — Scutari barracks exterior without foreground monument.
  8. `ks1_nurses_who_changed_history/assets/modern_hospital_ward_clean.jpg` (PD) — bright full-colour modern hospital room.
  9. `ks1_castles_and_monarchs/assets/european_plate_armour_alt.jpg` (CC0) — Met Museum Henry VIII European field armour (deleted unused grayscale `european_plate_armour.jpg`).
  10. `ks2_ww2/assets/ww2_air_raid_siren.jpg` (CC BY-SA 3.0) — real RAF Uxbridge Gents air raid siren.
  11. `ks2_ancient_egypt/assets/sennedjem_fields_colour_met.jpg` (CC0) — Met full-colour TT1 facsimile of Sennedjem tomb wall.
  12. `ks2_stone_to_iron_age/assets/flag_fen_wooden_posts.jpg` (CC BY-SA 3.0) — Flag Fen timber marker posts.
- **Note on `temp_backups/primary_fix_downloads.json` #13:** `european_plate_armour.jpg` (Met Gothic armour) was fetched during selection, replaced by full-colour `european_plate_armour_alt.jpg`, and removed from disk.
- **Existing on-disk museum assets reused/verified:** `baby_photo.jpg` (clothed baby on sheepskin rug), `bar_of_soap_linen.jpg`, `scutari_ward_barrett.jpg`, `florence_portrait.jpg` (`center top`), `bodiam_castle.jpg`, `wright_glider_1902.jpg`, `wooden_toys_set.jpg` (fixing `Toys L1` intra-lesson duplicate), `alfred_silver_penny_wergild.jpg`, `brunel_clifton_suspension_bridge_bristol.jpg`, `babbage_analytical_engine_science_museum.jpg`, `l2_src_b_carved_building_datestone_initials.jpg` (`MECHANICS INSTITUTE 1874`).
- **Cropped with `sharp` (original backed up to `temp_backups/l5_p3_ww1_british_war_victory_medals_orig.jpg`):** `ks2_local_history_detective/assets/l5_p3_ww1_british_war_victory_medals.jpg` (`1400×1082 → 1043×681`, colour bar & scale ruler cleanly removed).
- **Editorial HistoryStep IP plates (Puppeteer + `Lexend`):** `ks1_great_fire_of_london/assets/firebreak_gap_plate.png` (illustrating firebreak gap) and regenerated `great_fire_three_causes_plate.png` (inline credits stripped).

---

## 4. Automated Unit Audit Notes & Untouched Voiced `MED`/`LOW` Items (`£0.00` TTS)

### `audit_ks1_unit.cjs --strict` (non-audio; worktree omits gitignored `public/audio/` which lives on R2)
- `ks1_castles_and_monarchs`: **0** non-audio violations
- `ks1_local_history_doorstep`: **0** non-audio violations
- `ks1_nurses_who_changed_history`: **0** non-audio violations
- `ks1_pioneers_flight_exploration`: **0** non-audio violations
- `ks1_toys_homes_seaside`: **0** non-audio violations
- `ks1_great_fire_of_london`: **2** non-audio notes (kept honestly rather than bypassing Gate 2):
  - `[Gate 2]` `firebreak_gap_plate.png` — intentional custom editorial plate showing a pulled-down firebreak gap (no contemporary 1666 photo exists).
  - `[Gate 2]` `red_clay_bricks_london.jpg` — pre-existing `3.89:1` aspect ratio on glossary `"brick"`.

### Untouched Voiced `MED`/`LOW` Prose Nuances (Deferred at `£0.00` TTS)
Because `narrative_blocks[].text` / `content` across all 18 primary units are already voiced in warm Studio Storyteller voices on R2, the following minor cosmetic/prose `MED`/`LOW` notes in the Vision reports were **intentionally left untouched** (optional future audio pass only if ever requested):
- Minor US-spelling tokens inside already-voiced textbook paragraphs (e.g., `ks2_crime_and_punishment` p. 7 `"judgment"` in voiced block, `ks2_local_history_detective` p. 3 `"Chiseled"`, `ks2_ww2` p. 6 `"percent"`).
- Minor voiced phrasing/tense polish (e.g., `ks1_toys_homes_seaside` storybook p. 10 tense / p. 12 verb choice, `ks2_ww2` p. 28 heading `?:` typography note if inside static block).
- Non-matching grey `Lesson N` badges in KS2 Picture Word Bank syllable slots (minor `LOW` cosmetic notes on Stone Age p. 15, Romans p. 15, Anglo-Saxons p. 15, Egypt p. 15, WW2 pp. 26–27).
- Minor historical/chronology secondary wording notes already deferred to unit narrative (e.g., `ks2_kingdom_of_benin` TB p. 16 `"nearly 4,000"` vs p. 13 count; `ks2_stone_to_iron_age` TB p. 14 Box 1 range note).

---

## 5. Eyes-First PDF Visual QA Completed (`read_file` + Showcase PNGs)

- **Verified via `read_file` directly on compiled PDFs:**
  - `ks1_toys_homes_seaside_floorbook_topic_pack.pdf` p. 1 (clothed baby portrait, safeguarding cleared) & p. 5 (non-duplicate headers, beach hut, tablet, 3 chips per column).
  - `ks1_nurses_who_changed_history_floorbook_topic_pack.pdf` p. 5 (Florence Nightingale & Mary Seacole `center top` portraits unclipped).
  - `ks1_nurses_who_changed_history_ko_and_working_wall.pdf` p. 1 (full-colour `hospital`, `clean` soap, `healer` Scutari ward, `doctress`, `lamp`, `statue`, `remember`).
  - `ks1_castles_and_monarchs_storybook.pdf` p. 8 (royal banquet + Henry VIII European plate armour).
  - `ks1_castles_and_monarchs_table_cards.pdf` p. 2 (`1–4` sequence giveaways stripped).
  - `ks2_kingdom_of_benin_textbook.pdf` p. 5 (full brass waist pendant uncropped).
  - `ks2_kingdom_of_benin_pupil_workbook.pdf` p. 3 (`Source A` iron `eben` swords + updated `Royal Blade Clue` + Q1/Starter/Word Bank aligned 100%).
  - `ks2_ww2_textbook.pdf` p. 26 (real RAF Uxbridge Air Raid Siren in Word Bank).
  - `ks2_ww2_pupil_workbook.pdf` p. 5 (widened `74mm × 42mm` Evacuation Map w/ crisp `KENT` label), p. 9 (widened `74mm × 42mm` Kindertransport Map), & pp. 25–26 (all 6 quiz giveaways gone).
  - `ks2_stone_to_iron_age_pupil_workbook.pdf` p. 5 (Skara Brae matches Q1/Starter/Word Bank) & p. 12 (`CONNECTED BRONZE AGE BRITAIN` SVG spotless).
  - `ks2_ancient_egypt_pupil_workbook.pdf` p. 14 (`Hussein Abd el-Rassul` SVG spotless).
- **Showcase PNGs saved to conversation artifacts dir:**
  - `qa_primary_ks1_nurses_ko_sheet.png`
  - `qa_primary_ks2_benin_wb_p3.png`
  - `qa_primary_ks2_ww2_wb_p5.png`
  - `qa_primary_ks2_ww2_tb_p26_siren.png` *(re-captured over local HTTP so all `/units/...` & `/images/...` assets resolve cleanly)*
  - `qa_primary_ks2_stone_age_wb_p12.png`

---

## 6. Release Gate Verification

- **`npm run audit:provenance`:** **100% PASS** (`7,522` assets audited, `0` 404s, `0` missing provenance, `0` AI/synthetic artifacts, `0` commercial IP violations).
- **`npm run audit:pre-push` (`13/13` gates):** **EXIT `0` — 100% PASS**
  - `verify:lockfile`, `audit:security`, `verify:sanitization` (`0` issues / `21,806` files), `verify:vault` (`24,017` items), `audit:quiz-psychometrics` (`15,932` MCQs), `audit:quiz-semantics`, `audit:freshness` (`100% FRESH` / `84` units), `audit:uniformity`, `audit:textbook-pure`, `audit:links`, `audit:maps`, `audit:trailers`, `vite build` (`23.97s`, `14,522 / 20,000` Cloudflare files), and `audit:seo` (`1,157` sitemap URLs).
- **Cloudflare R2 PDF Sync (`scripts/sync_pdfs_to_r2.mjs`):** **`241` uploaded, `243` unchanged/skipped, `0` failed, `0` deletions** (`15.2s`).
- **Paid External Gemini Vision Re-Check:** **NOT run automatically** (per `AGENTS.md §6.3`). Optionally run a paid 50%-off Batch re-proofread on revised PDFs only if you want a second automated visual pass before external school printing.



---

## Round-2 Fix Sweep (`15 / 15` Remaining `HIGH`s Cleared — 2027-01-01)

- **Studio TTS Spend:** **`£0.00`** (zero edits to voiced `narrative_blocks[].text` / `content` or `lesson.sources[]` order)
- **Total Cumulative Primary Fix Result:** `80/80` Round-1 `HIGH`s + `15/15` Round-2 `HIGH`s cleared across all `12` affected units (`4` KS2 Textbooks, `6` KS2 Workbooks + `41` loose worksheets, `4` KS1 suites = `24` deliverables).

### Summary of All 15 Fixed Items (100% Eyes-First Verified on Compiled PDFs)

| # | Unit / Deliverable | Page | Fix Applied |
| ---: | :--- | ---: | :--- |
| 1 | `ks2_stone_to_iron_age_pupil_workbook` | 11 | Cropped bottom Peterborough Museum text label off `flag_fen_bronze_axes_spearhead.jpg` (`1280×469`, orig backed up); aligned `tasks[0]` Q1/Starter/Word Bank (`flat blade`, `palstave`, `hollow socket`, `side loop`)/Hints/Model Answer + `Bronze Shape Clue` to Flag Fen axe evolution (rejected duplicate `Cmglee Must Farm axes.jpg`). |
| 2 | `ks2_ancient_egypt_textbook` | 5 | Replaced Khafre smooth-cap photo with verified Pharaoh **Khufu’s Great Pyramid** (`khufu_great_pyramid_giza_verified.jpg`, CC BY-SA 3.0, flat stepped apex); synced all 3 refs + `ks2_illustrated_textbook_engine.cjs`. |
| 3 | `ks2_ancient_egypt_pupil_workbook` | 9 | Updated L4 `tasks[0]` Starter, `hints[0]`, and `model_answer` from `"black-and-gold jackal shrine"` → `"bronze-and-gold-leaf statue of jackal-headed Anubis"`. |
| 4 | `ks2_ancient_greece_textbook` | 6 | Replaced pillarboxed vertical photo with full-bleed landscape Doric marble columns (`parthenon_doric_columns_landscape.jpg`, CC BY 2.0, `1280×853`); removed `'parthenon_doric_marble_columns.jpg'` from `containBgColors` & switched VSS card `mode` to `landscape`. |
| 5 | `ks2_ancient_greece_pupil_workbook` | 7 | Added `artemision_bronze_full_statue.jpg` (CC BY-SA 4.0) cropped cleanly to head+torso+both outstretched arms (`957×538`, safeguarding-clean, **full raised empty right hand visible**) on L3 `sources[1]`. |
| 6 | `ks2_early_islamic_baghdad_pupil_workbook` | 2 | Backed up `baghdad_round_city_silk_road_map_ks2.png` and composited **`Basra Gate`** (`#793610`) over the duplicate left `"Damascus"` label in the Round City inset. |
| 7 | `ks2_crime_and_punishment_pupil_workbook` | 11 | Switched L5 `tasks[0].source_id` → `ks2_crime_and_punishment_l5_src_c` (`convict_leg_irons_transportation.jpg`, Bill Thompson in leg irons) and updated `model_answer` opening to `"Source A,"`. |
| 8 | `ks2_kingdom_of_benin_textbook` | 11 | Cropped left black-and-white scale bar and bottom `0–13` cm ruler out of `west_african_brass_manillas_ring.jpg` (`1370×780` with clean white margin, orig backed up). |
| 9 | `ks2_local_history_detective_textbook` | 15 | Replaced `Trig Pillar` Word Bank thumbnail with iconic white/stone UK OS column (`trig_pillar_closeup_uk.jpg`, CC BY-SA 2.0). |
| 10 | `ks2_local_history_detective_textbook` | 15 | Replaced `Parish Register` Word Bank thumbnail with `l3_src_b_parish_register_baptisms_marriages.jpg` (`left center` crop, handwritten `1863 Nov. 1` register). |
| 11 | `ks2_ww2_pupil_workbook` | 27 | Stripped explicit date giveaways in Part A Vocab Match (`NHS (1948)` → `NHS`, Defs B/C/F/H/I/L/N scrubbed of exact years/months) so Part B Chronology Challenge is unspoiled. |
| 12 | `ks1_local_history_doorstep_ko_and_working_wall` | 1 | Added `contain: true` to `cypher` glossary entry so the full **`EIIR`** cypher and crown display uncropped. |
| 13 | `ks1_nurses_who_changed_history_table_cards` & `_floorbook` | 1 | Replaced modern night floodlit Selimiye Barracks with authentic 1856 daylight coloured lithograph (`scutari_barracks_simpson_1856.jpg`, CC BY 4.0) on Table Cards p. 1 & Floorbook p. 1. |
| 14 | `ks1_pioneers_flight_exploration_storybook` | 15 | Replaced duplicate distant glider on `inventor` with Wilbur Wright at the lathe (`wilbur_wright_workshop_1897.jpg`, Public domain). |
| 15 | `ks1_toys_homes_seaside_storybook` | 3 | Replaced wooden spinning top on `When We Were Babies` (`L1 nb[0]`) with warm, fully clothed c. 1900 archival baby portrait (`vintage_baby_mother_1900.jpg`, Public domain; safeguarding verified). |

### Verification & Release Gates
- **KS2 Illustrated Textbooks (`4/4`):** `ks2_ancient_egypt`, `ks2_ancient_greece`, `ks2_kingdom_of_benin`, `ks2_local_history_detective` — **ALL 5 v4 gates PASS (`0px` overflow, `16/16` unique pp. 14–15 thumbs)**.
- **KS2 Pupil Workbooks (`6/6` + `41` worksheets):** **`0px` overflow**; `build_ks2_workbook_tasks_data.cjs` (`77/77`); `audit_ks2_workbook_tasks.cjs` (`12/12` units, `77/77` lessons PASS); `audit_ks2_worksheets.cjs` (`77/77 PASS`).
- **KS1 Suites (`4/4` = `24` deliverables):** **`0px` overflow**, exact page counts; **`0 / 0 / 0 / 0` non-audio strict violations** (`audit_ks1_unit.cjs --strict`).
- **Eyes-First Visual QA:** **15/15 fixed PDF pages** inspected via `read_file` + **4 showcase PNGs** captured over HTTP (`qa_primary_r2_greece_tb_p6.png`, `qa_primary_r2_greece_wb_p7.png`, `qa_primary_r2_baghdad_wb_p2.png`, `qa_primary_r2_local_history_tb_p15.png`).
- **`npm run audit:provenance`:** **100% PASS** (`7,524` assets audited, `0` 404s, `0` missing DB entries, `0` AI/synthetic artifacts, `0` IP violations).
- **Cloudflare R2 PDF Sync (`sync_pdfs_to_r2.mjs`):** **`88` uploaded, `396` skipped, `0` failed, `0` deletions (`6.4s`)**.
- **`npm run audit:pre-push` (`13/13` gates):** **EXIT `0`** (`verify:sanitization` `0` / `21,835` files, `audit:freshness` `100% FRESH` / `84` units, `vite build` `32.35s`, `14,529 / 20,000` Cloudflare files, `audit:seo` `1,157` sitemap URLs).
- **Optional Paid Vision Re-Check:** **NOT run automatically** (per `AGENTS.md §6.3`).

---

## Round-3 Final 9-Item Micro-Fix Sweep (2027-01-01)

- **Scope:** Strictly inside `C:\Projects\historystep-credit-upgrades` (`worktree/credit-upgrades`; `C:\Projects\historystep` `main` untouched).
- **Audio Spend:** **`£0.00` Studio TTS** (`0` voiced `narrative_blocks[].text`/content changes; `0` `lesson.sources[]` reordering).
- **New Commercial-Cleared Assets (`4`, registered in `scripts/master_rights_database.json` + `2` KS1 `verified_assets.json` manifests with `verified_era` & `verified_visual_notes`):**
  1. `ks2_stone_to_iron_age/assets/rotary_quern_complete_clean.jpg` (`CC BY-SA 3.0`, P Jeganathan — ruler-free complete circular stone rotary quern)
  2. `ks2_local_history_detective/assets/wymondham_market_cross_clean.jpg` (`CC BY-SA 2.0`, G Laird — clean 1618 Wymondham Market Cross, zero `CORAL` betting-shop sign)
  3. `ks1_local_history_doorstep/assets/victorian_brick_houses_chimneys.jpg` (`CC BY-SA 2.0`, Row17 — red-brick Victorian terraced houses with chimneys)
  4. `ks1_toys_homes_seaside/assets/grandparent_child_living_memory.jpg` (`CC BY 2.0`, Shixart1985 — grandfather holding hands with young girl in park, safeguarding verified)

### Item-by-Item Resolution (`7` Genuine `HIGH` + `1` Genuine `MED` Safeguarding + `1` Vision False Positive Caught via Plaque Crop)

| # | PDF | Page | Severity | Resolution |
| :--- | :--- | ---: | :--- | :--- |
| 1 | `ks2_stone_to_iron_age_pupil_workbook` | 13 | HIGH | Replaced broken three-view fragment with scale bars with `rotary_quern_complete_clean.jpg`; updated title/caption/provenance/question/alt honestly (`"Traditional Example"`), leaving voiced `text` untouched. |
| 2 | `ks2_ancient_greece_textbook` | 16 | HIGH | Fixed Timeline item 3 in `scripts/components/ks2_units/ks2_ancient_greece.cjs:305`: `"with Parthenon temples,"` → `"with marble temples like the Parthenon,"`. |
| 3 | `ks2_kingdom_of_benin_textbook` | 14 | HIGH | Fixed Quick Partner Check Q5 in `scripts/components/ks2_units/ks2_kingdom_of_benin.cjs:224` to match p. 11: `"Why did Dutch writer Olfert Dapper compare Benin’s palace to Haarlem and praise its streets?"`. |
| 4 | `ks2_ww2_pupil_workbook` | 5 | HIGH | Rebuilt & re-rasterized `evacuation_map_ks2_pupil.svg/.png` (1200×840, stacked `DEVON &` / `CORNWALL`, narrowed `380px` `MAP KEY (1939)`, shifted `Portsmouth`, removed top-right callout box, enlarged `22–30px` labels with halos) and widened `.artifact-detective-grid.is-map` to `82mm 1fr` + `.artifact-img` `height: 48mm` (`0px` overflow on both p. 5 and p. 9). |
| 5 | `ks2_ww2_pupil_workbook` | 11 | **False Positive** (+ LOW fix) | **Eyes-First bronze plaque crop (`winton_plaque_crop.png`) + `master_rights_database.json` proved Vision hallucinated the 2009 Prague statue.** `fuer_das_kind_winton_memorial_liverpool_st.jpg` genuinely depicts Flor Kent’s **2003 Liverpool Street Station `"Für Das Kind · Pro Dítě"`** memorial (`Unveiled 16 September 2003 by Sir Nicholas Winton`). Restored accurate 2003 London description in `scripts/ks2_ww2_worksheets_spec.json` and stripped the stray raw `(CC BY-SA 2.0)` licence tag (LOW fix). Left `data/ks2_ww2.json` accurate and untouched. |
| 6 | `ks2_local_history_detective_textbook` | 8 | MED (Safeguarding) | Replaced both references to `l4_p1_historic_market_cross_hall.jpg` with `wymondham_market_cross_clean.jpg`, removing the prominent bright-blue **`CORAL`** betting-shop sign. |
| 7 | `ks1_local_history_doorstep_storybook` | 3 | HIGH | Replaced wooden shopfront on `"Old Brick Houses"` (`L1 nb[1]` + `carpet_slides[2]`) with `victorian_brick_houses_chimneys.jpg` and matching caption/alt (leaving `L2 Source B` shopfront and voiced prose untouched). |
| 8 | `ks1_nurses_who_changed_history_ko_and_working_wall` | 1 | HIGH | Added `"contain": true` on `glossary` `"lamp"` entry (`florence_litho_wellcome.jpg`) so Florence Nightingale’s full head, face, and glowing handheld lamp display uncropped. |
| 9 | `ks1_toys_homes_seaside_storybook` | 4 | HIGH | Replaced Margarete Steiff portrait on `"Older Grown-Ups Remember"` (`L1 nb[2]` + `carpet_slides[3]` + `glue_ins[0].match_pairs[2]`) with `grandparent_child_living_memory.jpg` and matching caption/alt (kept `key_individuals[0]` Margarete Steiff authentic and voiced prose untouched). |

### Verification & Release Gates
- **KS2 Illustrated Textbooks (`3/3`):** `ks2_ancient_greece`, `ks2_kingdom_of_benin`, `ks2_local_history_detective` — **ALL 5 v4 gates PASS (`0px` overflow, `16/16` unique pp. 14–15 thumbs)**.
- **KS2 Pupil Workbooks (`2/2` + `17` worksheets):** `ks2_stone_to_iron_age` (`6` WS + `16p` WB) & `ks2_ww2` (`11` WS + `28p` WB at `48mm` map height) — **`0px` overflow** across every page; `build_ks2_workbook_tasks_data.cjs` (`77/77`); `audit_ks2_workbook_tasks.cjs` (`12/12` units, `77/77` lessons PASS); `audit_ks2_worksheets.cjs` (`77/77 PASS`).
- **KS1 Suites (`3/3` = `18` PDFs + `3` PPTXs):** `ks1_local_history_doorstep`, `ks1_nurses_who_changed_history`, `ks1_toys_homes_seaside` — **`0px` overflow**, **`0 / 0 / 0` non-Gate-4 strict violations** (audio MP3s live on R2, not in worktree).
- **Eyes-First Visual QA:** **9/9 target pages (+ WW2 p. 9)** verified directly via `read_file` + **4 single-page showcase PNGs** captured over HTTP (`qa_primary_r3_ww2_wb_p5.png`, `qa_primary_r3_stone_age_wb_p13.png`, `qa_primary_r3_local_history_tb_p8.png`, `qa_primary_r3_ks1_toys_p4.png`).
- **`npm run audit:provenance`:** **100% PASS** (`7,526` assets audited, `0` 404s, `0` missing DB entries, `0` AI/synthetic artifacts, `0` IP violations).
- **Cloudflare R2 PDF Sync (`sync_pdfs_to_r2.mjs`):** **`47` uploaded (`122.1 MB`), `437` skipped, `0` failed, `0` deletions (`3.4s`)**.
- **`npm run audit:pre-push` (`13/13` gates):** **EXIT `0`** (`verify:sanitization` `0` / `21,849` files, `audit:freshness` `100% FRESH` / `84` units, `vite build` `18.66s`, `14,533 / 20,000` Cloudflare files, `audit:seo` `1,157` sitemap URLs).
- **Optional 4th Paid Vision Re-Check:** **NOT run automatically** (per `AGENTS.md §6.3`); all `9/9` target pages (+ WW2 p. 9) were verified directly via Eyes-First inspection.
