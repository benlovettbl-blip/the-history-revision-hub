# HistoryStep — App-Wide Archival Rights & Provenance API Audit
_Generated: 2026-12-24T13:13:38.374Z · Mode: READ-ONLY · Runtime: 54.7s_

## 1. Executive Totals (All 9,731 Registered Entries)
- **Total rows inspected:** **9499** (9499 inside `units.*.sources` + 0 flat top-level asset keys; 3 scalar metadata keys skipped).
- **Wikimedia Commons API verified:** **3930** unique `File:` titles live-queried.
- **Library of Congress API:** Blocked — HTTP 403 bot-challenge gate on direct automated fetch (respected; no bypass attempted).
- **NARA Catalog API v2:** Unavailable — NARA Catalog API v2 requires an x-api-key header (NARA_API_KEY env var not set).

| Bucket | Count | Meaning |
| --- | ---: | --- |
| **(B) Genuine License / Copyright / AI Risk** | **0** | Needs image replacement or confirmed legal clearance before paid `/schools/` launch |
| **(A) Metadata Fix Only** | **601** | Verified PD / CC0 / CC BY / CC BY-SA / Hub IP — wrong credit, license tag, duplicate row, or flat schema |
| **(C) Unverifiable / Missing Source URL** | **3041** | Needs manual archive lookup (bare homepage, legacy domain, LoC 403, NARA key, non-API archive) |
| **(OK) Verified Clean & Matched** | **5857** | Live API or Hub IP clean with matching attribution & rights |

- **Post-1980 USGov claims:** 44 (plus 112 from 1970–1979 spot-checked)
- **Non-US/Non-UK national PD / non-EEA short-term rows:** 472
- **Placeholder/empty creator rows:** 0
- **Local binary issues (HTML 403 spoof / invalid magic / AI signature / missing file):** 47
- **KDP / Unit Cover / Print-script flagged assets:** 82

## 2. Reason Breakdown
### Bucket (B) — Risks
| Code | Rows |
| --- | ---: |

### Bucket (A) — Metadata Fixes
| Code | Rows |
| --- | ---: |
| `WM_CREATOR_MISMATCH` | 491 |
| `FORMAT_EXTENSION_MISMATCH` | 55 |
| `PRESS_AGENCY_ATTRIBUTION_CHECK` | 52 |
| `WM_STRICTER_DB_THAN_WM_PD` | 6 |

### Bucket (C) — Manual Archive Lookups
| Code | Rows |
| --- | ---: |
| `BARE_HOMEPAGE_URL` | 1698 |
| `NON_API_ARCHIVE` | 1257 |
| `NON_EEA_RULE_OF_SHORTER_TERM_VERIFY` | 112 |
| `NARA_API_KEY_REQUIRED_MANUAL_LOOKUP` | 56 |
| `LOC_API_BLOCKED_403_MANUAL_LOOKUP` | 52 |
| `SELF_DOMAIN_URL_NEEDS_ARCHIVE_LINK` | 13 |
| `USGOV_CLAIM_FOREIGN_ARCHIVE_HOST_VERIFY` | 5 |
| `LOCAL_FILE_MISSING_ON_DISK` | 1 |

## 3. Priority Modern Units (Wave 1–4)
| Unit | Total | (B) Risk | (A) Metadata | (C) Lookup | (OK) Clean |
| --- | ---: | ---: | ---: | ---: | ---: |
| `cme_new` | 255 | **0** | 21 | 81 | 153 |
| `gcse_cold_war` | 240 | **0** | 10 | 76 | 154 |
| `usa` | 236 | **0** | 32 | 86 | 118 |
| `maos_china` | 103 | **0** | 0 | 0 | 103 |

## 4. Top Flagged Units App-Wide (by Bucket B count)
| Unit | Total | (B) Risk | (A) Metadata | (C) Lookup | Post-1980 USGov | Non-US PD | Placeholder |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `weimar_nazi_germany` | 244 | 0 | 41 | 89 | 0 | 44 | 0 |
| `usa` | 236 | 0 | 32 | 86 | 2 | 11 | 0 |
| `aqa_germany` | 161 | 0 | 23 | 60 | 0 | 11 | 0 |
| `cie_germany` | 152 | 0 | 23 | 57 | 0 | 11 | 0 |
| `igcse_edexcel_germany` | 152 | 0 | 23 | 57 | 0 | 11 | 0 |
| `the_shoah` | 103 | 0 | 22 | 49 | 0 | 25 | 0 |
| `cme_new` | 255 | 0 | 21 | 81 | 15 | 82 | 0 |
| `aqa_conflict_interwar` | 192 | 0 | 17 | 56 | 0 | 5 | 0 |
| `aqa_elizabethan_england` | 143 | 0 | 17 | 18 | 0 | 0 | 0 |
| `edexcel_medicine` | 415 | 0 | 16 | 194 | 3 | 8 | 0 |
| `great_war` | 81 | 0 | 16 | 20 | 0 | 3 | 0 |
| `aqa_conflict_asia` | 213 | 0 | 16 | 83 | 2 | 23 | 0 |
| `cie_ww1` | 148 | 0 | 16 | 61 | 0 | 8 | 0 |
| `igcse_edexcel_ww1` | 145 | 0 | 15 | 56 | 0 | 5 | 0 |
| `eee` | 216 | 0 | 14 | 104 | 1 | 1 | 0 |
| `callsign_archive` | 229 | 0 | 14 | 154 | 0 | 1 | 0 |
| `cold_war` | 125 | 0 | 13 | 56 | 5 | 12 | 0 |
| `first_british_empire` | 113 | 0 | 13 | 36 | 0 | 4 | 0 |
| `cie_20c_core` | 153 | 0 | 12 | 52 | 3 | 10 | 0 |
| `great_war_part2` | 87 | 0 | 11 | 38 | 0 | 6 | 0 |
| `crime_punishment` | 204 | 0 | 11 | 6 | 0 | 0 | 0 |
| `aqa_conflict_ww1` | 138 | 0 | 11 | 50 | 0 | 8 | 0 |
| `monarchy_religion_power` | 104 | 0 | 10 | 47 | 0 | 0 | 0 |
| `gcse_cold_war` | 240 | 0 | 10 | 76 | 12 | 12 | 0 |
| `aqa_cold_war` | 149 | 0 | 10 | 64 | 0 | 19 | 0 |

## 5. KDP & Cover Assets Flagged
- **[A]** `/images/cme_new/kt3/cme_l9_banner_camp_david_signing_1978.jpg` (cme_new) — KDP_CME_BOOK_COVER — WM_CREATOR_MISMATCH (DB: "White House Photographic Office (NARA 181393)" vs WM: "Not know or unknown")
- **[A]** `/units/cme_new/assets/kt3_cover.png` (cme_new) — WORKBOOK_COVER:cme_new#3 — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- **[C]** `/units/cme_new/assets/kt2_cover.jpg` (cme_new) — WORKBOOK_COVER:cme_new#2 — BARE_HOMEPAGE_URL:gpophoto.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967)
- **[C]** `/images/cme_cover.jpg` (cme_new) — UNIT_COVER:cme_new, HERO_BG:cme_new, PRINT_SCRIPT:render_cme_28page_master_textbook.cjs — NON_API_ARCHIVE:jimmycarterlibrary.gov
- **[A]** `/units/usa/assets/sources/rosa-parks-bus-1956.jpg` (usa) — UNIT_COVER:us_civil_rights — PRESS_AGENCY_ATTRIBUTION_CHECK:UPI
- **[C]** `/images/checkpoint_charlie_tanks_1961.jpg` (gcse_cold_war) — UNIT_COVER:cold_war — NARA_API_KEY_REQUIRED_MANUAL_LOOKUP
- **[C]** `/images/checkpoint_charlie_tanks_1961.jpg` (gcse_cold_war) — UNIT_COVER:cold_war — NARA_API_KEY_REQUIRED_MANUAL_LOOKUP
- **[C]** `/images/cold_war/berlin_wall_fall_1989.jpg` (gcse_cold_war) — UNIT_COVER:gcse_cold_war, HERO_BG:gcse_cold_war, PRINT_SCRIPT:render_cold_war_twopage_workbook.cjs — NON_API_ARCHIVE:bundesarchiv.de
- **[C]** `/images/cold_war/berlin_wall_fall_1989.jpg` (gcse_cold_war) — UNIT_COVER:gcse_cold_war, HERO_BG:gcse_cold_war, PRINT_SCRIPT:render_cold_war_twopage_workbook.cjs — NON_API_ARCHIVE:bundesarchiv.de
- **[C]** `/images/cold_war/berlin_wall_fall_1989.jpg` (gcse_cold_war) — UNIT_COVER:gcse_cold_war, HERO_BG:gcse_cold_war, PRINT_SCRIPT:render_cold_war_twopage_workbook.cjs — NON_API_ARCHIVE:bundesarchiv.de
- **[C]** `/images/cold_war/berlin_wall_fall_1989.jpg` (gcse_cold_war) — UNIT_COVER:gcse_cold_war, HERO_BG:gcse_cold_war, PRINT_SCRIPT:render_cold_war_twopage_workbook.cjs — NON_API_ARCHIVE:bundesarchiv.de
- **[C]** `/images/cold_war/u2_cuba_missile_site_1962.jpg` (gcse_cold_war) — WORKBOOK_COVER:gcse_cold_war#2 — NON_API_ARCHIVE:jfklibrary.org
- **[C]** `/images/cold_war/u2_cuba_missile_site_1962.jpg` (gcse_cold_war) — WORKBOOK_COVER:gcse_cold_war#2 — NON_API_ARCHIVE:jfklibrary.org
- **[C]** `/images/usa_march_on_washington_leaders.jpg` (usa) — HERO_BG:usa — NARA_API_KEY_REQUIRED_MANUAL_LOOKUP
- **[C]** `/units/usa/assets/sources/airborne-little-rock-patrol.jpg` (usa) — WORKBOOK_COVER:usa#1, WORKBOOK_COVER:usa#5, PRINT_SCRIPT:render_usa_28page_master_textbook.cjs — BARE_HOMEPAGE_URL:catalog.archives.gov
- **[C]** `/units/usa/assets/sources/antiwar-pentagon-protest-1967.jpg` (usa) — WORKBOOK_COVER:usa#4 — BARE_HOMEPAGE_URL:commons.wikimedia.org
- **[C]** `/units/usa/assets/sources/us-soldier-patrolling-swamp.jpg` (usa) — WORKBOOK_COVER:usa#3 — BARE_HOMEPAGE_URL:catalog.archives.gov
- **[A]** `/images/russia_soviet_union/unit_cover_russia_wide.jpg` (cie_russia) — UNIT_COVER:cie_russia, HERO_BG:cie_russia, HERO_BG:russia_soviet_union — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- **[A]** `/images/russia_soviet_union/unit_cover_russia_wide.jpg` (russia_soviet_union) — UNIT_COVER:cie_russia, HERO_BG:cie_russia, HERO_BG:russia_soviet_union — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- **[A]** `/images/russia_soviet_union/cover_kt4_economy_society.jpg` (cie_russia) — WORKBOOK_COVER:russia_soviet_union#4 — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- **[A]** `/images/first_british_empire/battle_of_plassey_1757.jpg` (first_british_empire) — UNIT_COVER:first_british_empire — WM_CREATOR_MISMATCH (DB: "Major James Rennell / British Military Surveyors" vs WM: "Anonymous Unknown author")
- **[A]** `/images/great_war_cover.jpg` (great_war) — UNIT_COVER:great_war, HERO_BG:great_war — WM_CREATOR_MISMATCH (DB: "Official Admiralty / Royal Navy Photographer (Imperial War M" vs WM: "Adam Cuerden")
- **[A]** `/images/russia_soviet_union/cover_kt4_economy_society.jpg` (igcse_edexcel_ussr) — WORKBOOK_COVER:russia_soviet_union#4 — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- **[A]** `/images/russia_soviet_union/cover_kt4_economy_society.jpg` (igcse_edexcel_ussr) — WORKBOOK_COVER:russia_soviet_union#4 — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- **[A]** `/images/russia_soviet_union/cover_kt4_economy_society.jpg` (russia_soviet_union) — WORKBOOK_COVER:russia_soviet_union#4 — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- **[A]** `/units/usa/assets/sources/rosa-parks-bus-1956.jpg` (us_civil_rights) — UNIT_COVER:us_civil_rights — PRESS_AGENCY_ATTRIBUTION_CHECK:UPI
- **[C]** `/images/anglo_saxon_norman/unit_cover_bayeux_hastings_wide.jpg` (anglo_saxon_norman) — UNIT_COVER:anglo_saxon_norman, HERO_BG:anglo_saxon_norman — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg` (aqa_cold_war) — UNIT_COVER:aqa_cold_war, HERO_BG:aqa_cold_war, UNIT_COVER:igcse_edexcel_cold_war, HERO_BG:igcse_edexcel_cold_war — NON_API_ARCHIVE:trumanlibrary.gov
- **[C]** `/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg` (aqa_conflict_asia) — UNIT_COVER:aqa_conflict_asia, HERO_BG:aqa_conflict_asia — NARA_API_KEY_REQUIRED_MANUAL_LOOKUP
- **[C]** `/images/aqa_conflict_asia/unit_cover_conflict_asia.jpg` (aqa_conflict_asia) — UNIT_COVER:aqa_conflict_asia, HERO_BG:aqa_conflict_asia — NARA_API_KEY_REQUIRED_MANUAL_LOOKUP
- **[C]** `/images/aqa_norman_england/cover_unit_norman.jpg` (aqa_norman_england) — UNIT_COVER:aqa_norman_england — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/images/prison_hulks.jpg` (australia) — UNIT_COVER:australia — NON_API_ARCHIVE:rmg.co.uk
- **[C]** `/images/cold_war/berlin_wall_fall_1989.jpg` (cie_20c_core) — UNIT_COVER:gcse_cold_war, HERO_BG:gcse_cold_war, PRINT_SCRIPT:render_cold_war_twopage_workbook.cjs — NON_API_ARCHIVE:bundesarchiv.de
- **[C]** `/images/checkpoint_charlie_tanks_1961.jpg` (cold_war) — UNIT_COVER:cold_war — BARE_HOMEPAGE_URL:catalog.archives.gov
- **[C]** `/images/cold_war/berlin_wall_fall_1989.jpg` (cold_war) — UNIT_COVER:gcse_cold_war, HERO_BG:gcse_cold_war, PRINT_SCRIPT:render_cold_war_twopage_workbook.cjs — NON_API_ARCHIVE:bundesarchiv.de
- **[C]** `/images/cold_war/u2_cuba_missile_site_1962.jpg` (cold_war) — WORKBOOK_COVER:gcse_cold_war#2 — NON_API_ARCHIVE:jfklibrary.org
- **[C]** `/images/nhs_established.jpg` (edexcel_medicine) — WORKBOOK_COVER:edexcel_medicine#4 — BARE_HOMEPAGE_URL:nationalarchives.gov.uk
- **[C]** `/images/sargent_gassed_1919.jpg` (edexcel_medicine) — UNIT_COVER:great_war_part2, HERO_BG:great_war_part2 — NON_API_ARCHIVE:iwm.org.uk
- **[C]** `/units/edexcel_medicine/assets/authentic_18th_19th.jpg` (edexcel_medicine) — WORKBOOK_COVER:edexcel_medicine#3 — NON_API_ARCHIVE:britishmuseum.org
- **[C]** `/units/edexcel_medicine/assets/authentic_western_front.jpg` (edexcel_medicine) — WORKBOOK_COVER:edexcel_medicine#5, PRINT_SCRIPT:render_medicine_western_front_twopage_workbook.cjs — NON_API_ARCHIVE:iwm.org.uk
- **[C]** `/images/armada_portrait.jpg` (eee) — HERO_BG:eee, WORKBOOK_COVER:eee#2 — NON_API_ARCHIVE:rmg.co.uk
- **[C]** `/images/elizabeth_coronation_robes.jpg` (eee) — WORKBOOK_COVER:eee#1 — BARE_HOMEPAGE_URL:commons.wikimedia.org
- **[C]** `/images/family_of_henry_viii_c1545.jpg` (eee) — UNIT_COVER:monarchy_religion_power, HERO_BG:monarchy_religion_power — NON_API_ARCHIVE:rct.uk
- **[C]** `/images/john_white_chief_herowan.jpg` (eee) — WORKBOOK_COVER:eee#3 — NON_API_ARCHIVE:britishmuseum.org
- **[C]** `/images/sargent_gassed_1919.jpg` (great_war_part2) — UNIT_COVER:great_war_part2, HERO_BG:great_war_part2 — NON_API_ARCHIVE:iwm.org.uk
- **[C]** `/images/aqa_cold_war/unit_cover_cold_war_potsdam_1945.jpg` (igcse_edexcel_cold_war) — UNIT_COVER:aqa_cold_war, HERO_BG:aqa_cold_war, UNIT_COVER:igcse_edexcel_cold_war, HERO_BG:igcse_edexcel_cold_war — NON_API_ARCHIVE:trumanlibrary.gov
- **[C]** `/images/checkpoint_charlie_tanks_1961.jpg` (igcse_edexcel_cold_war) — UNIT_COVER:cold_war — BARE_HOMEPAGE_URL:catalog.archives.gov
- **[C]** `/images/cold_war/u2_cuba_missile_site_1962.jpg` (igcse_edexcel_cold_war) — WORKBOOK_COVER:gcse_cold_war#2 — NON_API_ARCHIVE:jfklibrary.org
- **[C]** `/images/prison_hulks.jpg` (industrialisation_and_empire) — UNIT_COVER:australia — NON_API_ARCHIVE:rmg.co.uk
- **[C]** `/units/ks1_castles_and_monarchs/assets/bodiam_castle.jpg` (ks1_castles_and_monarchs) — UNIT_COVER:ks1_castles_and_monarchs, HERO_BG:ks1_castles_and_monarchs — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/units/ks2_ancient_egypt/assets/banner_unit_hero.jpg` (ks2_ancient_egypt) — UNIT_COVER:ks2_ancient_egypt, HERO_BG:ks2_ancient_egypt — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/units/ks2_early_islamic_baghdad/assets/banner_unit_hero.jpg` (ks2_early_islamic_baghdad) — UNIT_COVER:ks2_early_islamic_baghdad, HERO_BG:ks2_early_islamic_baghdad — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/units/ks2_maya_civilisation/assets/banner_unit_hero.jpg` (ks2_maya_civilisation) — UNIT_COVER:ks2_maya_civilisation, HERO_BG:ks2_maya_civilisation — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/images/armada_portrait.jpg` (monarchy_religion_power) — HERO_BG:eee, WORKBOOK_COVER:eee#2 — NON_API_ARCHIVE:rmg.co.uk
- **[C]** `/images/family_of_henry_viii_c1545.jpg` (monarchy_religion_power) — UNIT_COVER:monarchy_religion_power, HERO_BG:monarchy_religion_power — NON_API_ARCHIVE:rct.uk
- **[C]** `/images/ocr_ancient/cleopatra_cover_berlin_bust.jpg` (ocr_cleopatra) — UNIT_COVER:ocr_cleopatra — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/images/ocr_ancient/rome_cover_capitoline_wolf.jpg` (ocr_foundations_of_rome) — UNIT_COVER:ocr_foundations_of_rome, HERO_BG:ocr_foundations_of_rome — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/images/ocr_ancient/persia_cover_cyrus_tomb.jpg` (ocr_persian_empire) — UNIT_COVER:ocr_persian_empire, HERO_BG:ocr_persian_empire — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/images/post_war_britain_cover.jpg` (post_war_britain) — UNIT_COVER:post_war_britain — NON_API_ARCHIVE:commons.wikimedia.org
- **[C]** `/images/post_war_britain/aldermaston_cnd_demo.jpg` (post_war_britain) — HERO_BG:post_war_britain — NON_API_ARCHIVE:warwick.ac.uk

## 6. Pilot Wave 1: `cme_new` Detail
### `cme_new` Bucket (B) — 0 rows

### `cme_new` Bucket (A) — 21 rows
- L10 Lesson 10 Hero Banner `/images/cme_new/kt3/cme_l9_banner_camp_david_signing_1978.jpg` — WM_CREATOR_MISMATCH (DB: "White House Photographic Office (NARA 181393)" vs WM: "Not know or unknown")
- L12 Workbook Cover KT3 `/units/cme_new/assets/kt3_cover.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L8 Plate 8.1 `/images/cme_karameh_battle_1968.jpg` — WM_CREATOR_MISMATCH (DB: "Official Jordanian Military Photographer" vs WM: "The original uploader was NJT1 at Arabic Wikipedia .")
- L3 Narrative Plate 5 `/images/cme_palestinian_refugees_leaving_gaza.webp` — FORMAT_EXTENSION_MISMATCH(file=.webp,actual=.png)
- L10 Source E `/units/cme_new/assets/camp_david_accords.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L5 Source A (Government of Israel) `/units/cme_new/assets/card_eshkol.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L9 Plate 9.1 `/units/cme_new/assets/yom_kippur_crossing.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L1 Unit Key Individual (The United Nations (UNGA, UNSC, UNEF & UNRWA)) `/images/cme_united_nations_emblem_blue.png` — WM_CREATOR_MISMATCH (DB: "United Nations Official Emblem (Wikimedia Commons)" vs WM: "Joowwww")
- L8 Key Individual (Yasser Arafat) `/units/cme_new/assets/card_arafat.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L1 Key Individual (Arthur Balfour) `/units/cme_new/assets/card_balfour.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L10 Key Individual (Menachem Begin) `/units/cme_new/assets/card_begin.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L2 Key Individual (David Ben-Gurion) `/units/cme_new/assets/card_bengurion.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L6 Key Individual (Moshe Dayan) `/units/cme_new/assets/card_dayan.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L4 Key Individual (Sir Anthony Eden) `/units/cme_new/assets/card_eden.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L7 Key Individual (Golda Meir) `/units/cme_new/assets/card_golda.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L1 Unit Key Individual (King Hussein) `/units/cme_new/assets/card_hussein.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L5 Key Individual (Gamal Abdel Nasser) `/units/cme_new/assets/card_nasser.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L12 Key Individual (Yitzhak Rabin) `/units/cme_new/assets/card_rabin.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L9 Key Individual (Anwar Sadat) `/units/cme_new/assets/card_sadat.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L1 Unit Key Individual (Yitzhak Shamir) `/units/cme_new/assets/card_shamir.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- L2 Narrative Plate 1 `/units/cme_new/assets/king_david_ruins.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)

### `cme_new` Bucket (C) — 81 rows
- L5 Workbook Cover KT2 `/units/cme_new/assets/kt2_cover.jpg` — BARE_HOMEPAGE_URL:gpophoto.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967) (https://gpophoto.gov.il/)
- L0 Cover Plate `/images/cme_cover.jpg` — NON_API_ARCHIVE:jimmycarterlibrary.gov (https://www.jimmycarterlibrary.gov/digital_library/camp_david/)
- L10 Narrative Plate 3 `/images/cme_sadat_memorial_1981.jpg` — BARE_HOMEPAGE_URL:catalog.archives.gov (https://catalog.archives.gov/)
- L13 Narrative Plate 1 (L12_B1) `/images/gcse_cold_war/kt3/cw_l11_b4_bush_gorbachev_malta_1989.jpg` — NON_API_ARCHIVE:commons.wikimedia.org (https://commons.wikimedia.org/wiki/Category:Malta_Summit)
- L1 Cartographic Reference `/images/middle_east_map_cia_reference.jpg` — NON_API_ARCHIVE:cia.gov (https://www.cia.gov/the-world-factbook/maps/)
- L5 Timeline Plate `/images/operation_focus_mirage_formation.jpg` — BARE_HOMEPAGE_URL:dvidshub.net (https://www.dvidshub.net/)
- L11 Timeline Plate `/assets/cme_new_yitzhak_rabin.jpg` — NON_API_ARCHIVE:commons.wikimedia.org (https://commons.wikimedia.org/wiki/Category:Yitzhak_Rabin)
- L2 Narrative Plate 7 `/images/cme_1948_arab_invasion_map.png` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1948) (https://www.archives.gov.il)
- L4 Source B `/images/cme_alahram_suez_1956.jpg` — BARE_HOMEPAGE_URL:gate.ahram.org.eg; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1956) (https://gate.ahram.org.eg)
- L1 Narrative Plate 1 `/images/cme_allenby_jerusalem_1917.jpg` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1917) (https://www.archives.gov.il)
- L7 Source E `/images/cme_allon_plan_1967_map.jpg` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967) (https://www.archives.gov.il/)
- L5 Source C `/images/cme_banias_spring_headwaters_1967.jpg` — BARE_HOMEPAGE_URL:gpophoto.gov.il (https://gpophoto.gov.il/)
- L2 Source C `/images/cme_bengurion_declaration_1948.jpg` — NON_API_ARCHIVE:gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1948) (https://www.gov.il/en/departments/general/gpo-history)
- L5 Narrative Plate 1 `/images/cme_cairo_summit_1964.jpg` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1964) (https://www.archives.gov.il)
- L9 Source A `/images/cme_egyptians_crossing_suez_1973.jpg` — BARE_HOMEPAGE_URL:mod.gov.eg; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1973) (https://www.mod.gov.eg)
- L5 Source B `/images/cme_golan_heights_relief_map_1967.jpg` — BARE_HOMEPAGE_URL:archives.mod.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967) (https://www.archives.mod.gov.il)
- L9 Source B `/images/cme_israeli_crossing_suez_1973.jpg` — NON_API_ARCHIVE:gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1973) (https://www.gov.il/en/departments/general/gpo-history)
- L1 Narrative Plate 4 `/images/cme_middle_east_mandates_1921_map.jpg` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1921) (https://www.archives.gov.il)
- L6 Source A `/images/cme_paratroopers_western_wall_1967.jpg` — NON_API_ARCHIVE:gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967) (https://www.gov.il/en/departments/general/gpo-history)
- L9 Narrative Plate 3 `/images/cme_yom_kippur_golan_1973_map.jpg` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1973) (https://www.archives.gov.il)
- L9 Plate 9.4 `/images/golda_meir.jpg` — NON_API_ARCHIVE:gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1973) (https://www.gov.il/en/departments/government_press_office)
- L5 Source A `/images/israel_national_water_carrier_1964_map.png` — BARE_HOMEPAGE_URL:nli.org.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1964) (https://www.nli.org.il)
- L5 Timeline Plate `/images/israeli_troops_wall.jpg` — BARE_HOMEPAGE_URL:gpophoto.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967) (https://gpophoto.gov.il/)
- L7 Source D `/units/cme_new/assets/bar_lev_line_fortifications_map.png` — NON_API_ARCHIVE:commons.wikimedia.org; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1973) (https://commons.wikimedia.org/wiki/Main_Page)
- L5 Source D `/units/cme_new/assets/cme_banias_spring_headwaters_1967.jpg` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967) (https://www.archives.gov.il)
- L7 Plate 7.2 `/units/cme_new/assets/cme_bar_lev_line_fortifications_1970.jpg` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1970) (https://www.archives.gov.il)
- L2 Narrative Plate 2 `/units/cme_new/assets/cme_david_ben_gurion__d597_087_.jpg` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1946) (https://www.archives.gov.il)
- L2 Source A / Timeline Plate `/units/cme_new/assets/cme_tel_aviv_yafo__997008136796005171_.jpg` — BARE_HOMEPAGE_URL:nli.org.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1948) (https://www.nli.org.il/en)
- L3 Source E `/units/cme_new/assets/cme_un_palestine_partition_versions_1947.jpg` — BARE_HOMEPAGE_URL:digitallibrary.un.org; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1947) (https://digitallibrary.un.org)
- L7 Narrative Plate 1 `/units/cme_new/assets/conquered_territories_1967.png` — BARE_HOMEPAGE_URL:archives.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967) (https://www.archives.gov.il)
- L6 Source E `/units/cme_new/assets/dayan_rabin_lions_gate_1967.jpg` — BARE_HOMEPAGE_URL:gpo.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967) (https://www.gpo.gov.il)
- L9 Source C `/units/cme_new/assets/israeli_deversoir_crossing_1973.jpg` — BARE_HOMEPAGE_URL:mod.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1973) (https://www.mod.gov.il)
- L3 Source D `/units/cme_new/assets/jewish_immigrants_haifa_1949.jpg` — BARE_HOMEPAGE_URL:gpo.gov.il; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1949) (https://www.gpo.gov.il)
- L5 Source E `/units/cme_new/assets/nasser_1958.jpg` — NON_API_ARCHIVE:ahram.org.eg; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1967) (https://www.ahram.org.eg/archive/1967/05/23/)
- L9 Source E `/units/cme_new/assets/sadat_operations_center_1973.jpg` — BARE_HOMEPAGE_URL:gate.ahram.org.eg; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1973) (https://gate.ahram.org.eg)
- L3 Source B `/units/cme_new/assets/UN_Partition_Plan_For_Palestine_1947_fixed.png` — BARE_HOMEPAGE_URL:discovery.nationalarchives.gov.uk; NON_EEA_RULE_OF_SHORTER_TERM_VERIFY (year=1947) (https://discovery.nationalarchives.gov.uk)
- L3 Timeline Plate `/assets/cme_suez_crisis.jpg` — NON_API_ARCHIVE:iwm.org.uk (https://www.iwm.org.uk/collections/item/object/205164214)
- L4 Source C `/images/british_psyops_leaflet_suez_1956.jpg` — BARE_HOMEPAGE_URL:discovery.nationalarchives.gov.uk (https://discovery.nationalarchives.gov.uk)
- L7 Source A `/images/cme_1967_occupied_territories_cia_map.png` — NON_API_ARCHIVE:cia.gov (https://www.cia.gov/readingroom/)
- L6 Narrative Plate 3 `/images/cme_1967_sinai_campaign_map.jpg` — NON_API_ARCHIVE:westpoint.edu (https://www.westpoint.edu/academics/academic-departments/history/atlases)
- L6 Source D `/images/cme_1967_sinai_june7_8_map.jpg` — NON_API_ARCHIVE:westpoint.edu (https://www.westpoint.edu/academics/academic-departments/history/six-day-war)
- L8 Source C `/images/cme_arafat_un_1974.png` — BARE_HOMEPAGE_URL:dam.media.un.org (https://dam.media.un.org)
- L1 Source B `/images/cme_balfour_declaration_1917.jpg` — NON_API_ARCHIVE:bl.uk (https://www.bl.uk/collection-items/the-balfour-declaration)
- L4 Source D `/images/cme_british_tanks_port_said_1956.jpg` — NON_API_ARCHIVE:iwm.org.uk (https://www.iwm.org.uk/collections/item/object/205193510)
- L8 Source E `/images/cme_fatah_fedayeen_lebanon_1979.jpg` — BARE_HOMEPAGE_URL:palarchive.org (https://www.palarchive.org/)
- L13 Hero Banner (L12_BANNER) `/images/cme_new/kt3/cme_l11_banner_oslo_city_hall.jpg` — NON_API_ARCHIVE:commons.wikimedia.org (https://commons.wikimedia.org/wiki/Category:Oslo_City_Hall)
- L10 Hero Banner (L9_BANNER) `/images/cme_new/kt3/cme_l9_banner_white_house_south_lawn.jpg` — NON_API_ARCHIVE:commons.wikimedia.org (https://commons.wikimedia.org/wiki/Category:South_Lawn_of_the_White_House)
- L11 Source A `/images/cme_operation_litani_1978_map.jpg` — NON_API_ARCHIVE:commons.wikimedia.org (https://commons.wikimedia.org/wiki/Category:1978_South_Lebanon_conflict)
- L12 Source B `/images/cme_oslo_areas_map.png` — BARE_HOMEPAGE_URL:ochaopt.org (https://www.ochaopt.org)
- L4 Narrative Plate 1 `/images/cme_port_said_british_troops_1956.jpg` — NON_API_ARCHIVE:iwm.org.uk (https://www.iwm.org.uk/collections)
- L4 Narrative Plate 5 `/images/cme_port_said_from_air.jpg` — NON_API_ARCHIVE:iwm.org.uk (https://www.iwm.org.uk/collections/item/object/205164214)
- L2 Source A `/images/cme_sergeants_affair_1947.jpg` — NON_API_ARCHIVE:iwm.org.uk (https://www.iwm.org.uk/collections/item/object/205193500)
- L5 Narrative Plate 2 `/images/cme_sinai_peninsula_map.jpg` — NON_API_ARCHIVE:cia.gov (https://www.cia.gov/readingroom/document/cia-rdp85t00875r001500020001-4)
- L10 Source D `/images/cme_sinai_withdrawal_zones_cia_1979.jpg` — LOC_API_BLOCKED_403_MANUAL_LOOKUP (https://www.loc.gov/resource/g7422s.ct002341/)
- L4 Source E `/images/cme_suez_1956_campaign_map.jpg` — BARE_HOMEPAGE_URL:discovery.nationalarchives.gov.uk (https://discovery.nationalarchives.gov.uk)
- L1 Source A `/images/cme_sykes_picot_1916_map.jpg` — NON_API_ARCHIVE:discovery.nationalarchives.gov.uk (https://discovery.nationalarchives.gov.uk/details/r/C4409562)
- L10 Source A `/images/cme_treaty_triple_handshake_1979.jpg` — BARE_HOMEPAGE_URL:jimmycarterlibrary.gov (https://www.jimmycarterlibrary.gov)
- L11 Narrative Plate 3 `/images/cme_unifil_lebanon_map.jpg` — BARE_HOMEPAGE_URL:unifil.unmissions.org (https://unifil.unmissions.org/)
- L9 Narrative Plate 1 `/images/cme_yom_kippur_1973_map.png` — BARE_HOMEPAGE_URL:commons.wikimedia.org (https://commons.wikimedia.org)
- L1 Source E `/images/jerusalem_mandate_panorama_1920.jpg` — LOC_API_BLOCKED_403_MANUAL_LOOKUP (https://www.loc.gov/item/2019705743/)
- L3 Source A `/images/nakba_unrwa_khan_younis_1948.jpg` — NON_API_ARCHIVE:unrwa.org (https://www.unrwa.org/who-we-are/photo-and-film-archive)
- L3 Source C `/images/nakba_unrwa_women_bread_1948.jpg` — NON_API_ARCHIVE:unmultimedia.org (https://unmultimedia.org/photo/)
- L1 Unit Key Individual (Ariel Sharon) `/images/sharon_yom_kippur.jpg` — BARE_HOMEPAGE_URL:commons.wikimedia.org (https://commons.wikimedia.org)
- L7 Source C `/images/un_resolution_242_document_1967.jpg` — NON_API_ARCHIVE:digitallibrary.un.org (https://digitallibrary.un.org/record/90717)
- L1 Unit Key Individual (Benjamin Netanyahu) `/units/cme_new/assets/benjamin_netanyahu.jpg` — BARE_HOMEPAGE_URL:commons.wikimedia.org (https://commons.wikimedia.org)
- L1 Unit Key Individual (Bill Clinton) `/units/cme_new/assets/bill_clinton.jpg` — BARE_HOMEPAGE_URL:commons.wikimedia.org (https://commons.wikimedia.org)
- L11 Key Individual (Ariel Sharon) `/units/cme_new/assets/card_sharon.png` — BARE_HOMEPAGE_URL:commons.wikimedia.org (https://commons.wikimedia.org)
- L1 Unit Key Individual (Harry Truman) `/units/cme_new/assets/card_truman.png` — BARE_HOMEPAGE_URL:commons.wikimedia.org (https://commons.wikimedia.org)
- L10 Source B `/units/cme_new/assets/carter_congress_camp_david_1978.jpg` — LOC_API_BLOCKED_403_MANUAL_LOOKUP (https://www.loc.gov/item/2011661623/)
- L11 Plate 11.2 `/units/cme_new/assets/cme_idf_coastal_advance_1982.jpg` — NON_API_ARCHIVE:commons.wikimedia.org (https://commons.wikimedia.org/wiki/Category:1982_Lebanon_War)
- L6 Source A `/units/cme_new/assets/cme_sinai_peninsula_map.jpg` — BARE_HOMEPAGE_URL:commons.wikimedia.org (https://commons.wikimedia.org)
- L5 Source D `/units/cme_new/assets/cme_stevan_kragujevic__gamal_abdel_naser_u_beogradu__1962.jpg` — BARE_HOMEPAGE_URL:muzej-jugoslavije.org (https://www.muzej-jugoslavije.org)
- L11 Source A `/units/cme_new/assets/henry_kissinger.jpg` — BARE_HOMEPAGE_URL:fordlibrarymuseum.gov (https://www.fordlibrarymuseum.gov/)
- L1 Unit Key Individual (Jimmy Carter) `/units/cme_new/assets/jimmy_carter.jpg` — BARE_HOMEPAGE_URL:commons.wikimedia.org (https://commons.wikimedia.org)
- L9 Source D `/units/cme_new/assets/kissinger_golda_meir_1973.jpg` — BARE_HOMEPAGE_URL:nixonlibrary.gov (https://www.nixonlibrary.gov)
- L1 Source D `/units/cme_new/assets/mcmahon_hussein_map_1915.png` — NON_API_ARCHIVE:discovery.nationalarchives.gov.uk (https://discovery.nationalarchives.gov.uk/details/r/C4409562)
- L2 Source D `/units/cme_new/assets/palestine_1947_map.png` — NON_API_ARCHIVE:un.org (https://www.un.org/unispal/document/auto-insert-181156/)
- L2 Source E `/units/cme_new/assets/palestine_1949_map.png` — BARE_HOMEPAGE_URL:untso.unmissions.org (https://untso.unmissions.org)
- L1 Source C `/units/cme_new/assets/theodor_herzl.jpg` — BARE_HOMEPAGE_URL:zionistarchives.org.il (https://www.zionistarchives.org.il)
- L1 Unit Key Individual (Yasser Arafat) `/units/cme_new/assets/yasser_arafat.jpg` — BARE_HOMEPAGE_URL:commons.wikimedia.org (https://commons.wikimedia.org)
- _...and 1 more in JSON report._

## 7. Local Binary / Magic-Byte / AI Signature Issues
- Total unique local asset issues: **47**
- `/units/cme_new/assets/camp_david_accords.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/king_david_ruins.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/images/cme_palestinian_refugees_leaving_gaza.webp` — FORMAT_EXTENSION_MISMATCH(file=.webp,actual=.png)
- `/units/cme_new/assets/yom_kippur_crossing.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/kt3_cover.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_balfour.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_bengurion.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_eden.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_eshkol.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_nasser.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_dayan.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_golda.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_arafat.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_sadat.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_begin.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_rabin.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_hussein.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/cme_new/assets/card_shamir.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/images/weimar_individuals/marlene_dietrich.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/weimar_individuals/ernst_th_lmann.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/weimar_individuals/george_elser.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/units/great_war/assets/map_lesson2_b.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/great_war/assets/was_greedy_boy.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/units/great_war/assets/was_boiling_point.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/images/medieval_england/source_e_battle_abbey_ruins.jpg` — FILE_MISSING_ON_DISK
- `/units/water_and_sanitation/assets/was_roman_bathhouse.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/images/ocr_foundations_of_rome/cinema/c12_bronze_law_tablet.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/constance-lytton.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/diego-the-circumnavigator.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/dolores-huerta.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/empress-matilda.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/eratosthenes-of-cyrene.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/fannie-lou-hamer.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/funmilayo-ransome-kuti.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/henry-johnson.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/hypatia-of-alexandria.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/sylvia-pankhurst.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.webp)
- `/images/callsigns/the-apollo-flight-director.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/the-freedom-rider.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/the-stamford-scout.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/callsigns/themistocles-of-athens.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/russia_soviet_union/cover_kt4_economy_society.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/russia_soviet_union/ki_kornilov.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/russia_soviet_union/l05_b1_constituent_assembly_jan1918.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/russia_soviet_union/l05_src_a_brest_map_1918.png` — FORMAT_EXTENSION_MISMATCH(file=.png,actual=.jpg)
- `/images/russia_soviet_union/l16_src_b_hujum_unveiling_1927.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
- `/images/russia_soviet_union/unit_cover_russia_wide.jpg` — FORMAT_EXTENSION_MISMATCH(file=.jpg,actual=.png)
