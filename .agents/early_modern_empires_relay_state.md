# `early_modern_empires` — Overnight Relay State & Morning Report

- **Overall Status:** `IN PROGRESS — Leg 2 COMPLETE · Spawning Leg 3`
- **Protocol:** `.agents/early_modern_empires_relay_protocol.md`
- **Unit ID:** `early_modern_empires` (*Gunpowder & Oceanic Empires, c. 1450–1750*, 6 enquiries, Year 8, `ks3_standard: "v3"`)
- **relay_model:** `gemini-4-neon-high`
- **Narrative Prose SHA-1 Lock:** `9524eab4363f5216aa6832166b8009cfe8734f80`

---

## Morning Wake-Up Report
*(Populated automatically by Leg 4 at completion.)*

---

## 4-Leg Relay Progress

| Leg | Scope | Conversation ID | Status | Commit | Double-Check |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1/4** | Step 0 + Waves 1–2 Authoring, GIS Maps, Eyes-First Visuals, Open-Drawer QA (`$0` TTS) | `9309c2a1-01fd-4993-a84c-4e4024719a64` | `✅ COMPLETE` | `e6214e252` | Pass #1 ✅ (15 critical + polish + 4 UI defects fixed; 19/19 CLI gates PASS) |
| **2/4** | Wave 3: Studio TTS, Literary Audio, Core v2 Workbook + MS + Full-Colour Textbook + Retrieval + Bib, PNG QA, R2 Sync | `c6b62e76-f75c-414e-bbf0-b7eff02d29f8` | `✅ COMPLETE` | `PENDING_HASH` | Pass #2 ✅ (7 critical + 4 polish defects fixed; 114/114 Studio MP3s + 13/13 PDFs + R2 sync 0 failed) |
| **3/4** | Waves 4–5: Core + Deep Wiring (`DW:8/8`), Tours + Trailer, 6 Cinema Stories, 6 Museum V2 Exhibits + Audio, R2 Sync | `PENDING` | `LAUNCHING` | — | Pass #3 PENDING |
| **4/4** | Independent Deep QA, Live R2 HTTP 200, Multi-Surface Chromium QA, Tracker Sync, Pre-Push Gate & Release | `PENDING` | `PENDING` | — | Pass #4 PENDING |

---

## Adversarial Red-Team Defect Log (Passes #1–#4)

### Pass #1 (Leg 1 — Prose, Pedagogy & Live UI · Subagent `e4dc46b0-14ca-4c1a-943a-4adb28b4d0d4` + Eyes-First/Chromium QA)
All **15 Critical defects**, **all Polish items**, and **4 Eyes-First/Chromium UI bugs** were fixed and re-verified (`19/19` Wave-2 CLI gates `TOTAL_FAILURES=0`, `0` console/page/asset errors, `0px` horizontal overflow, `0` bottom source dumps):
1. **L1 Constantinople → Istanbul 1453 myth:** Corrected across L1 B1, Quiz Q3, L2 DN1, Spotlight S1, and Timeline MS3 (official documents retained *Kostantiniyye*; *Istanbul* grew in everyday Turkish speech).
2. **L2 Nur Jahan hunt conflation + arithmetic bug (`2+2 ≠ 6`):** Fixed to **1617 Malwa** (4 tigers with 6 shots: two single shots + two shots each) across L2 B4, `key_individuals`, and Literary Companion L2 (`story_check` aligned).
3. **L3 causal anachronism (1449 before 1433) + 1414/1415 giraffe conflation:** Re-ordered L3 B2 so Beijing/canal/border costs halted fleets after 1433 before the 1449 Tumu shock sealed Great Wall building & 1477 log hiding; clarified 1414 Bengal gift (from Malindi) + 1415 direct Malindi giraffe in L3 B1, Q3, Spotlight, and Literary Companion L3.
4. **L4 Galileo Jan 1610 log dates:** Fixed Literary Companion L4 to exact *Sidereus Nuncius* timeline (cloudy night on 9 Jan only; clear sky & two moons east on 10 Jan; 11 & 13 Jan progression).
5. **L6 Source A King Philip IV reign (`1621–1655` → `1621–1665`):** Fixed title/citation AND cropped the erroneous modern Wikimedia graphic overlay off `public/images/early_modern_empires/eme_l6_piece_of_eight.jpg` (re-inspected Eyes-First).
6. **L2 B5 economic slip:** Fixed `"quarter of world trade"` → `"quarter of world output"`.
7. **L5 Literary Companion copyright/attribution risk:** Replaced paraphrased 1962 *Broken Spears* verse with 100% original factual `storied_micro_history` on Felipe Guaman Poma's 1615 illustrated letter, and moved `verbatim_literature` to L6 using verified verbatim 1681 Public Domain **Andrew Marvell's *"Bermudas"*** (linking Ormus, Lebanon, and Mexique Bay — fetched verbatim from Wikisource).
8. **L1 Source E copyright transparency:** Replaced false "Public Domain" stamp on modern scholarship with accurate `CDPA s.30(1ZA)` critical-study attribution; marked L1 Literary Companion as a composite adaptation and added `"Adapted from"` on condensed primary sources.
9. **Prose craft, biological precision & British English:** Restored `"dissections"` (replacing `"human cuts"`), aligned Merian plate (`eme_l4_merian_butterfly.jpg`) to `"caterpillars, cocoons, and moths"`, replaced `"spuds, corn"` with `"potatoes, maize, tomatoes, and cacao"`, updated Akbar's *Ibadat Khana* to `"Zoroastrian"` alongside Muslim/Hindu/Jain/Jesuit, aligned `"1850"` across L6, updated L4 `(1450–1705)` & L5 `(1492–1615)` date spans, `"rivalling"`, `"besiege"`, `"Number One"`.
10. **Do Now leak & Quiz traceability:** Fixed L6 DN9 (`Manila` instead of L6 vocab `Manila Galleon`), L4 DN6 (`Paper`), added `Habsburg` (L1 B5), `Canon of Medicine` & `Holland` (L4), `Quechua` & `today’s Bolivia` (L5).
11. **Eyes-First visual caption fixes:** Fixed L4 Source C (`Five` Moon engravings, not `Four`), L1 Source D (`in front of white-capped Janissaries`), removed watermarked `eme_l6_ortelius_ottoman.jpg`, and fixed Era Atlas Pacific Manila galleon / Zheng He sea routing + L6 interactive map `d3-geo` pin coordinates.
12. **Glossary 36/36 parity:** Added all 8 missing lesson vocab terms (`Renaissance`, `Royal Society`, `Smallpox`, `Eurocentrism`, `Connected Histories`, `Piece of Eight`, `Manila Galleon`, `Interpretation`).
13. **Live UI Open-Drawer Browser QA fixes:** Fixed L1 `counterfactualPrompt` string (eliminated `[object Object]`), migrated all 6 `concept_widget` layouts to native `visual_organiser_engine.js` schemas (`nodes`, `tiers`, `shift_nodes`, `bands`, `sides+rows`, `bars`), aligned L3/L4/L6 `workbook_recto` schemas (`events`, `splitColumns+rings`, `colHeaders+auditRows`), and aligned Visual Story Sheet card imagery.

### Pass #2 (Leg 2 — Wave 3 Studio TTS, Print Suite & Visual QA · Subagent `8d262f0a-ffc8-4c5f-a5eb-9938b9f06675` + Eyes-First PNG QA)
All **7 Critical defects**, **4 Polish items**, and **2 Freshness/Museum pre-flight findings** were fixed, recompiled, and re-verified (`0px` overflow across Workbook 16p / Textbook 16p / Retrieval 8p / Literary 8p, `13/13` `pdf-parse` verified, `114/114` Studio MP3s with `0` Edge fallbacks, `117` audio + `15` PDFs synced to Cloudflare R2 with `0` failed):
1. **Workbook p. 3 QR Source Mismatch:** Fixed Rabbi Eliyahu Capsali QR from `lesson=1&source=B` (Bellini portrait) → `lesson=1&source=C` (`scripts/render_early_modern_empires_workbook.cjs`).
2. **Workbook p. 5 Blank `d3-geo` Map Clipping & Dropped Neighbours:** Rebuilt `eme_l2_mughal_blank_outline_mono.svg` (+ `.webp`) using `geoMercator().fitExtent([[12, 8], [668, 257]], geoBox(56, 4.5, 104, 37.5)).clipExtent([[-2, -2], [682, 267]])` with `fill="none"` across all non-Antarctica Natural Earth polygons — restoring complete Southern India, Sri Lanka, and all surrounding Asian/Arabian borders with `0` labels/dots/boxes (re-verified via `read_file` on `wb_p05.png` + synced L2 `ks3_scaffolding` pin coords).
3. **Workbook p. 14 Unexpected Museum Finale Tiers & Spoilers:** Fixed `tier: 1..6` in `src/data/unit_relics.js` (so Excavation Log displays `Find #1`–`#6` + `MYSTERY FIND #6`), added `isSynthesisExhibit: true` on `eme_06`, tightened option lengths (`longest: 1/6`), and rewrote `Claim A`/`Claim B` to be 100% object-spoiler-free while aligning `debateSide` cleanly (`audit:museum-hypotheses` PASS).
4. **Workbook Mark-Scheme Blank Rubric Cells (6/6) & Missing Page Numbers:** Added `.level` and `.verdict` to all `tier_building`/`tier_developing`/`tier_top` entries in `data/early_modern_empires.json` (`0` empty `<td>` triplets) and registered `early_modern_empires` (`pp. 2–3`..`pp. 12–13`) in `src/engine/workbook_page_map.json` & `.js`.
5. **Workbook p. 9 Header Fact-Leak & JSON↔Print `workbook_recto` Parity:** Replaced fact-leaking `L4.cornellBridge` and synced `L1`–`L5` `workbook_recto` 1-to-1 with clean leak-free printed prompts (`0` prose SHA drift).
6. **Workbook p. 11 (*Lienzo de Tlaxcala*) Reversed Halo Callouts:** Moved Left-of-image clues (`Q1 • Feathered Nobles (Left)`, `Q2 • Bottom Edge Supplies`) to Left column and Right-of-image clues (`Q3 • Standing Woman (Right)`, `Q4 • Seated Leader`) to Right column across Workbook, Mark Scheme keys, and `ks3_scaffolding`.
7. **Banned Decorative Tier-2 Term (`bullion`) in Classroom Textbook:** Replaced `"global bullion"` → `"global silver"` on pp. 2 & 3 (`scripts/components/master_textbook_registry.cjs`) and recompiled 16p Textbook (`30/30` verbatim blocks, `audit:textbook-pure` PASS).
8. **Polish & Freshness Fixes:** Updated `L4` (`1450–1705`) & `L5` (`1492–1615`) task dates, added `Pomeranz & Subrahmanyam` to L6 p. 13 header, varied Front Cover `secondOverviewPara`, added inline `↓ Link:` fill lines on p. 3, tagged `tier: "schema"` & `"causal"` on quiz items (unlocking full `▸ / ▸▸ / ▸▸▸` ramp on Retrieval Companion), and resolved 2 duplicate Visual Story Sheet outcome images (`verify_unit_freshness.cjs` 100% FRESH).

- **Pass #3 (Leg 3 — Wiring & Flagship Media):** Pending
- **Pass #4 (Leg 4 — Final Release Auditor):** Pending

---

## Live R2 & Audit Verification Summary
- **Leg 2 Wave-3 Audio, Print & R2 Inventory (`100% PASS`, `0` Edge fallbacks):**
  - **Studio Audio (`114` MP3s, `0` tiny/zero-byte):** `30` Narrative Blocks + `6` Cold-Open Prologues + `30` Layer 3 Sources + `42` Visual Story Sheet clips + `6` Literary Companion tracks (`r0..r5.mp3`), all with exact acoustic `timings.json` & SHA-256 `audio_hashes.json`.
  - **Canonical Print Suite (`13` PDFs `pdf-parse` verified):** `16p` Core KS3 v2 Pupil Workbook (`3.47 MB`), `13p` Page-Matched Teacher Mark Scheme (`1.12 MB`), `6 × 2p` per-lesson Workbook slices, `16p` Full-Colour Master Textbook (`2.92 MB`, `30/30` verbatim blocks), `8p` Gen-2 Retrieval Companion (`1.24 MB`, `70` Qs) + `3p` Printable Answer Key (`355 KB`) + Interactive Web Answer Key, `8p` Literary Companion Magazine Anthology (`2.11 MB`), and `6p` Standalone Source Bibliography (`537 KB`).
  - **Cloudflare R2 Sync:** `npm run sync:audio:r2` (`117 uploaded, 0 failed`) & `npm run sync:pdfs:r2` (`15 uploaded, 0 failed`).
  - **Leg 2 CLI Gates:** `audit_ks3_workbook_pedagogy` PASS, `audit_ks3_scaffolding` (`21/21`, `0` errors), `audit:textbook-pure` PASS, `audit:maps` PASS (`257` SVGs), `audit:museum-hypotheses` PASS (`330` exhibits, `longest: 1/6`), `audit:provenance` PASS (`7,434` assets, `0` AI/404/IP), `verify_unit_freshness` 100% FRESH, `verify_sanitization` (`21,037` files, `0` issues).
- **Leg 1 Wave-2 CLI Gates (`19/19 PASS`, `$0.00` TTS):** `audit_readability` (`Avg 14.3 w/s`, `FK 11.9`, `ProseFK 11.2`, `3+syl 7.4%`), `audit_narrative_craft`, `audit_ks3_writing_engine --strict-v3`, `audit_narrative_question_answerability --strict` (`30/30`), `sync_spotlight_stage_answers --audit`, `lint_source_fidelity`, `audit_unit_hygiene --strict`, `cold_open_engine --strict` (`6/6`), `audit_ks3_scaffolding` (`21/21`), `audit_donow_grounding`, `verify_curriculum_facts`, `verify_images`, `audit:provenance` (`7,434` assets `0` AI/404/IP violations), `audit_literary_companions`, `audit:maps`, `audit_quiz_distractor_lengths --strict` (`120` MCQs, `0` anachronisms), `audit_quiz_semantics`, `verify_living_timelines` (`18` milestones), `verify_unit_freshness`, `verify_sanitization`.
- **Leg 1 Open-Drawer Chromium QA (`L1, L2, L5, L6` + Hub + Top-Bar Atlas):** `0` console errors, `0` page errors, `0` failed assets, `0` broken images, `0px` horizontal overflow, `0` `.further-primary-sources-section` bottom dumps.
