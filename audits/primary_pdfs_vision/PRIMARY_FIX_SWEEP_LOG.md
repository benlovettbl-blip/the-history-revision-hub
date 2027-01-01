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

