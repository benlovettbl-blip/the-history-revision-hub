# HistoryStep — Museum Standardisation & In-Lesson Audio Deep-Link Programme

**Programme Goal:** Turn every HistoryStep Museum object into a live, 1-click in-lesson teaching portal (**`🏛️ Open in Museum · Listen`** / solemn **`🏛️ Archival Witness · Listen`**) and guarantee **100% platform-wide consistency** (`6` Museum objects + Studio Audio Close-Looks wired `6/6` into lessons across every KS2, KS3, GCSE, iGCSE, and OCR unit; `4/4` across every KS1 unit).

---

## Executive Dashboard (`76` Live Units)

| Phase | Scope | Units Covered | Objects Wired In-Lesson | Paid TTS | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Phase 1 — Engine Deep-Links** | Auto-detect Museum images across `plate_tabs`, `stage_hook_map` Archival Photo toggles, and single plates; 1-click `autoPlayAudio` `<dialog closedby="any">` lightbox; solemn `Archival Witness · Listen` styling; KS1 `Look Closer & Listen`; footer card `Listen in Museum` | All `39` built + any future unit | Engine-wide | `$0.00` | ✅ DONE (`a48ec393b`) |
| **Phase 2 — `6/6` Built-Unit Standardisation** | Wire all `76` remaining unwired Museum exhibits across `30` KS2/KS3/GCSE units (joining `ks2_stone_to_iron_age`, `age_of_revolutions`, `the_shoah`) with 100% SHA-256 prose lock | `39 / 76` (`100%` KS1, KS2, KS3 + `5` Edexcel) | `192 / 192` + `6` Shoah + `24` KS1 | `$0.00` | ✅ DONE |
| **Phase 3 — Cross-Board Shared Museum Wings** | `src/data/museum_v2/cross_board_bridges.js` + `6/6` in-lesson wiring for `16` overlapping GCSE/iGCSE units (`gcse_cold_war`, `usa`, `7` AQA, `4` iGCSE Edexcel, `3` CIE iGCSE) + Gates 8 & 9 in `scripts/audit_museum_v2.cjs` | **`55 / 76` (`72.4%`)** | **`288 / 288`** (`48×6`) + `6` Shoah + `24` KS1 | `$0.00` | ✅ DONE |
| **Phase 4 — Remaining Unique KS4 Museums** | Build `16` genuinely new 6-object Eyes-First collections (`96` objects + Studio Audio Close-Looks) + bridge their `5` cross-board twins (`21` units total → **`76 / 76 = 100%`**) | `21` remaining (`16` new sets) | `126` slots (`21×6`) | Studio TTS (per wave sign-off) | ⏳ READY FOR SIGN-OFF |

---

## Coverage by Stage / Exam Board (After Phase 1–3)

| Stage / Exam Board | Total Units | Museum Complete (`6/6` / `4/4`) | Remaining for Phase 4 |
| :--- | :---: | :---: | :---: |
| **KS1** (*Our Handling Table*, `4`/unit) | 6 | **6 / 6 (100%)** | 0 |
| **KS2** (`6`/unit) | 12 | **12 / 12 (100%)** | 0 |
| **KS3** (`6`/unit, incl. solemn `the_shoah`) | 16 | **16 / 16 (100%)** | 0 |
| **GCSE Edexcel (1HI0)** | 16 | **7 / 16** (`edexcel_medicine`, `weimar_nazi_germany`, `eee`, `cme_new`, `spain_new_world`, `gcse_cold_war`, `usa`) | 9 |
| **GCSE AQA (8145)** | 11 | **7 / 11** (`aqa_cold_war`, `aqa_germany`, `aqa_health_people`, `aqa_elizabethan_england`, `aqa_conflict_ww1`, `aqa_migration_empires`, `aqa_power_people`) | 4 |
| **iGCSE Edexcel (4HI1)** | 6 | **4 / 6** (`igcse_edexcel_cold_war`, `igcse_edexcel_germany`, `igcse_edexcel_medicine`, `igcse_edexcel_ww1`) | 2 |
| **iGCSE CIE (0470)** | 5 | **3 / 5** (`cie_germany`, `cie_ww1`, `cie_20c_core`) | 2 |
| **OCR Ancient History (J198)** | 4 | **0 / 4** | 4 |
| **Total** | **76** | **55 / 76 (72.4%)** | **21** (`16` new collections) |

---

## Phase 4 Execution Waves (Awaiting TTS / Curation Green Light)

| Wave | New 6-Object Collections to Build | Cross-Board Twins Automatically Unlocked (`$0` extra TTS) | Units Unlocked | New Exhibits & Audio |
| :--- | :--- | :--- | :---: | :---: |
| **Wave 4A — Edexcel P1/P2 Flagships** | `crime_punishment`, `american_west`, `migrants_britain`, `warfare_british_society`, `henry_viii_ministers` | — | **5** (`60 / 76`) | `30` |
| **Wave 4B — High-Leverage Multi-Board** | `anglo_saxon_norman`, `russia_soviet_union`, `aqa_america_opportunity`, `richard_and_john` | `aqa_norman_england`, `cie_russia`, `igcse_edexcel_ussr`, `cie_usa`, `igcse_edexcel_usa` | **9** (`69 / 76`) | `24` |
| **Wave 4C — Modern Depth & Unique AQA** | `maos_china`, `aqa_conflict_interwar`, `aqa_conflict_asia` | — | **3** (`72 / 76`) | `18` |
| **Wave 4D — OCR Ancient History (J198)** | `ocr_persian_empire`, `ocr_alexander`, `ocr_foundations_of_rome`, `ocr_cleopatra` | — | **4** (`76 / 76 = 100%`) | `24` |

### Permanent Automated Guardrails (`scripts/audit_museum_v2.cjs`)
- **Gates 1–7:** Two-speed word ceilings, zero boilerplate, disk & commercial rights clearance, valid lesson links, KS1/KS2 safeguarding isolation, solemn exhibit protections, zero third-party URLs.
- **Gate 8 (Added Phase 3):** Every cross-board bridge in `src/data/museum_v2/cross_board_bridges.js` must map exactly `6` distinct curated exhibits to valid `lessonIndex` targets with `0` KS1/KS2 safeguarding leaks.
- **Gate 9 (Added Phase 3):** Every canonical KS2/KS3/GCSE Museum unit (`32` standard) and every bridged KS4 Museum unit (`16`) must have **100% (`6/6`)** of its Museum exhibits wired into in-lesson `narrative_blocks` plates/tabs (`288 / 288`).
