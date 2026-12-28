# HistoryStep — Museum Standardisation & In-Lesson Audio Deep-Link Programme

**Programme Goal:** Turn every HistoryStep Museum object into a live, 1-click in-lesson teaching portal (**`🏛️ Open in Museum · Listen`** / solemn **`🏛️ Archival Witness · Listen`**) and guarantee **100% platform-wide consistency** (`6` Museum objects + Studio Audio Close-Looks wired `6/6` into lessons across every KS2, KS3, GCSE, iGCSE, and OCR unit; `4/4` across every KS1 unit).

---

## Executive Dashboard (`76` Live Units)

| Phase | Scope | Units Covered | Objects Wired In-Lesson | Paid TTS | Status |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Phase 1 — Engine Deep-Links** | Auto-detect Museum images across `plate_tabs`, `stage_hook_map` Archival Photo toggles, and single plates; 1-click `autoPlayAudio` `<dialog closedby="any">` lightbox; solemn `Archival Witness · Listen` styling; KS1 `Look Closer & Listen`; footer card `Listen in Museum` | All `39` built + any future unit | Engine-wide | `$0.00` | ✅ DONE (`a48ec393b`) |
| **Phase 2 — `6/6` Built-Unit Standardisation** | Wire all `76` remaining unwired Museum exhibits across `30` KS2/KS3/GCSE units (joining `ks2_stone_to_iron_age`, `age_of_revolutions`, `the_shoah`) with 100% SHA-256 prose lock | `39 / 76` (`100%` KS1, KS2, KS3 + `5` Edexcel) | `192 / 192` + `6` Shoah + `24` KS1 | `$0.00` | ✅ DONE |
| **Phase 3 — Cross-Board Shared Museum Wings** | `src/data/museum_v2/cross_board_bridges.js` + `6/6` in-lesson wiring for `16` overlapping GCSE/iGCSE units (`gcse_cold_war`, `usa`, `7` AQA, `4` iGCSE Edexcel, `3` CIE iGCSE) + Gates 8 & 9 in `scripts/audit_museum_v2.cjs` | **`55 / 76` (`72.4%`)** | **`288 / 288`** (`48×6`) + `6` Shoah + `24` KS1 | `$0.00` | ✅ DONE |
| **Phase 4 — Remaining Unique KS4 Museums** | Built `16` brand-new 6-object Eyes-First collections (`96` objects + Studio Audio Close-Looks) + bridged `5` cross-board twins (`21` units total → **`76 / 76 = 100%`**); added OCR J198 `.ocr-plate-tabs` + Museum deep-link support in `ancient_lesson_renderer.js` | **`76 / 76` (`100%`)** | **`414 / 414`** (`69×6`) + `6` Shoah + `24` KS1 | Studio TTS (`96/96` `gemini_studio`, `0` fallbacks) | ✅ DONE |

---

## Coverage by Stage / Exam Board (All Phases 1–4 Complete)

| Stage / Exam Board | Total Units | Museum Complete (`6/6` / `4/4`) | Remaining |
| :--- | :---: | :---: | :---: |
| **KS1** (*Our Handling Table*, `4`/unit) | 6 | **6 / 6 (100%)** | 0 |
| **KS2** (`6`/unit) | 12 | **12 / 12 (100%)** | 0 |
| **KS3** (`6`/unit, incl. solemn `the_shoah`) | 16 | **16 / 16 (100%)** | 0 |
| **GCSE Edexcel (1HI0)** | 16 | **16 / 16 (100%)** | 0 |
| **GCSE AQA (8145)** | 11 | **11 / 11 (100%)** | 0 |
| **iGCSE Edexcel (4HI1)** | 6 | **6 / 6 (100%)** | 0 |
| **iGCSE CIE (0470)** | 5 | **5 / 5 (100%)** | 0 |
| **OCR Ancient History (J198)** | 4 | **4 / 4 (100%)** | 0 |
| **Total** | **76** | **76 / 76 (100%)** | **0** |

---

## Phase 4 Completed Waves (`96 / 96` New Gemini Studio Audio Close-Looks)

| Wave | New 6-Object Collections Built | Cross-Board Twins Automatically Unlocked (`$0` extra TTS) | Units Unlocked | New Exhibits & Audio | Status |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **Wave 4A — Edexcel P1/P2 Flagships** | `crime_punishment`, `american_west`, `migrants_britain`, `warfare_british_society`, `henry_viii_ministers` | — | **5** (`60 / 76`) | `30` | ✅ DONE |
| **Wave 4B — High-Leverage Multi-Board** | `anglo_saxon_norman`, `russia_soviet_union`, `igcse_edexcel_usa`, `richard_and_john` | `aqa_norman_england`, `cie_russia`, `igcse_edexcel_ussr`, `cie_usa`, `aqa_america_opportunity` | **9** (`69 / 76`) | `24` | ✅ DONE |
| **Wave 4C — Modern Depth & Unique AQA** | `maos_china`, `aqa_conflict_interwar`, `aqa_conflict_asia` | — | **3** (`72 / 76`) | `18` | ✅ DONE |
| **Wave 4D — OCR Ancient History (J198)** | `ocr_persian_empire`, `ocr_alexander`, `ocr_foundations_of_rome`, `ocr_cleopatra` | — | **4** (`76 / 76 = 100%`) | `24` | ✅ DONE |

### Permanent Automated Guardrails (`scripts/audit_museum_v2.cjs`)
- **Gates 1–7:** Two-speed word ceilings, zero boilerplate, disk & commercial rights clearance, valid lesson links, KS1/KS2 safeguarding isolation, solemn exhibit protections, zero third-party URLs.
- **Gate 8:** Every cross-board bridge in `src/data/museum_v2/cross_board_bridges.js` (`21` total) maps exactly `6` distinct curated exhibits to valid `lessonIndex` targets with `0` KS1/KS2 safeguarding leaks.
- **Gate 9:** Every canonical KS2/KS3/GCSE Museum unit (`48` standard) and every bridged KS4 Museum unit (`21`) has **100% (`6/6`)** of its Museum exhibits wired into in-lesson `narrative_blocks` plates/tabs (**`414 / 414`** slots, **`318 / 318`** curated exhibits & Studio Audio Close-Looks).

---

## Post-Phase-4 New-Unit Museum Additions

| Unit ID | Date | Exhibits & Provenance | Audio Close-Looks | Quiz & QA Status |
| :--- | :---: | :--- | :--- | :--- |
| `pre_1066_britain` *(KS3 Y7)* | `27 Dec 2026` | **`6` genuinely unseen commercial-cleared exhibits** (`pre1066_01..06`: Snettisham Torc, Hoxne Pepper Pot, Franks Casket, Hunterston Brooch, Sittingbourne Seax, Fuller Brooch) kept outside `narrative_blocks` (parity with `ks3_migration_britain` & `stuarts_civil_war`). | **`6 / 6`** Gemini Studio Audio Close-Looks (`50/50 M/F`, `-16.9` to `-17.4 dB`, R2 synced). | `A:2 B:2 C:2` non-cyclic keys (`bcabac`), `pre1066_02` marked `isSynthesisExhibit: true`, `6/6` images loaded (`0` broken) in live Chromium QA; pushed `79310f4c3`. |
| `ks3_migration_britain` *(KS3)* | `28 Dec 2026` | **`6 / 6`** Museum V2 sidecar curation (`src/data/museum_v2/units/ks3_migration_britain.js`, `kmb_01..06`, Eyes-First verified, `commercial_use_permitted: true`, `6/6` in-lesson wired). | **`6 / 6`** Gemini Studio Audio Close-Looks (`50/50 M/F`, `-16.6` to `-17.6 dB`, `0` QA flags, R2 synced). | Gate 10 enforced (`366 / 366` curated & voiced). |
| `stuarts_civil_war` *(KS3)* | `28 Dec 2026` | **`6 / 6`** Museum V2 sidecar curation (`src/data/museum_v2/units/stuarts_civil_war.js`, `scw_01..06`, Eyes-First verified, `commercial_use_permitted: true`, `6/6` in-lesson wired). | **`6 / 6`** Gemini Studio Audio Close-Looks (`50/50 M/F`, `scw_06` peak trimmed `-1.0 dB` & wallLabel overlap `18%`, R2 synced). | Gate 10 enforced (`366 / 366` curated & voiced). |
| `medieval_lives_and_wars` *(KS3)* | `28 Dec 2026` | **`6 / 6`** existing Museum V2 sidecar (`medieval_lives_and_wars.js`, `mlw_01..06`, Eyes-First verified, `commercial_use_permitted: true`). | **`6 / 6`** Gemini Studio Audio Close-Looks (`50/50 M/F`, `-16.6` to `-17.5 dB`, `0` QA flags, R2 synced). | Gate 10 enforced (`366 / 366` curated & voiced). |

### Gate 10 Added (`scripts/audit_museum_v2.cjs`)
- Hard-fails if any active Museum V2 exhibit runs on V1 fallback (`!ex.isCuratedV2`), lacks a spec in `data/museum_v2_tours_specs.json`, lacks a valid `gemini_studio` entry in `src/data/museum_v2/audio_close_looks.js`, or has no MP3 both locally and in `data/r2_audio_sync_manifest.json` (**`366 / 366`** passing).
