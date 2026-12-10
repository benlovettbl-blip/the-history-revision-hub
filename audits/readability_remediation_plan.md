# Whole-Hub Readability Remediation Plan (Publisher-Calibrated)

**Calibrated Against:** Pearson Edexcel GCSE History Student Books (FK 13.5-14.9, 11.7%-13.7% 3+syl), Hodder Edexcel Medicine Foundation (FK 13.1, 11.6% 3+syl), GL Assessment *Read All About It* (15y 7m GCSE demand; 25% of 15yo at RA <= 12), and EEF/Alex Quigley (95%-98% known-word threshold).

## Remediation Progress
- **Completed Unit 1 (`✅ DONE — Storyteller + Plain English (🟢 GREEN)`):** `edexcel_medicine` (`KT1–KT5`, all 26/26 lessons) — rewritten to Pearson-calibrated Storyteller + Plain English (`Avg 16.8 w/s | 92 w/blk | RawFK 14.3 | ProseFK 14.0 | 3+syl 10.7%`, `0` jargon hits keeping `Yersinia pestis`, `0` Spec Word-Lock gaps across 147 clauses, `130/130` Stage Question & Chronology Spine parity) + stale narrative Read-Aloud cleanly hidden via `narrative_audio_pending: true` (keeping primary source audio active) + KT3/KT4/KT5 Workbooks, all 5 Era Master Textbooks, Retrieval Companions (`24p+10p` & `8p+3p`), 26 lesson PDFs, and 37 PDFs synced to Cloudflare R2 (`d40c56455`).
- **Completed Unit 2 (`✅ DONE & PUSHED [0bd8075d6] — Storyteller + Plain English + Counsell Pass (🟢 GREEN)`):** `gcse_cold_war` (`KT1–KT3`, all 12/12 lessons) — rewritten to Pearson-calibrated scene-first Christine Counsell storytelling + Plain English (`Avg 17.6 w/s | 98 w/blk | RawFK 14.7 | ProseFK 13.7 | 3+syl 13.3%`, `0` violations, `0` oral-rhythm warnings, `78/78` Spec Word-Lock clauses, `60/60` Stage Question parity, `12/12` Visual Organiser & Spotlight sync) + UK Natural browser voice fallback wired into `src/engine/lesson_renderer.js` for `narrative_audio_pending: true` + KT1–KT3 (`16p` each) & `48p` Master Workbooks, 3 Slim Key-Topic Textbooks (`12p` each), Retrieval Companion (`16p + AK 6p`), 12 lesson PDFs, and Cloudflare R2 PDFs synced & pushed to `origin main`.
- **Completed Unit 3 (`✅ DONE & PUSHED [9bf245ad7] — Storyteller + Plain English + Counsell Pass (🟢 GREEN)`):** `great_war_part2` (KS3 Year 9, 5/5 lessons, `narrative_audio_pending: true`) — remediated from `ProseFK 16.3 / RawFK 16.9 / 3+syl 20.7%` to **`Avg 15.8 w/s | 84 w/blk (cap 105w) | RawFK 12.2 (cap 14) | ProseFK 11.8 (cap 13.5) | 3+syl 7.3% (cap 13%)`** (`0` violations, `0` oral warnings, `25/25` Stage parity, `5/5` Do Now grounding), plus `16p` Workbook, `8p` Textbook, Retrieval Companion (`8p + AK 3p · 58 Qs`), 5 lesson PDFs, and `100% FRESH`.
- **Completed Unit 4 (`✅ DONE & PUSHED [9bf245ad7] — Storyteller + Plain English + Counsell Pass (🟢 GREEN)`):** `weimar_nazi_germany` (GCSE Edexcel 1HI0/31, 16/16 lessons, `narrative_audio_pending: true`) — remediated from `ProseFK 16.6 / RawFK 17.3 / 3+syl 19.3%` to **`Avg 17.5 w/s | 91 w/blk (cap 115w) | RawFK 14.7 (cap 15.5) | ProseFK 14.0 (cap 15) | 3+syl 12.8% (cap 15%)`** (`0` violations, `0` oral warnings, `137/137` Spec Word-Lock clauses, `80/80` Stage parity, `16/16` Do Now & Spotlight sync), plus KT1–KT4 (`20p` each) & `80p` Master Workbooks, KT1–KT4 Textbooks (`12p` each), Retrieval Companion (`20p + AK 8p · 190 Qs`), 16 lesson PDFs, and `100% FRESH`.
- **Completed Unit 5 (`✅ DONE & PUSHED [9bf245ad7] — Storyteller + Plain English + Counsell Pass (🟢 GREEN)`):** `cme_new` (GCSE Edexcel 1HI0/P5, 13/13 lessons, `narrative_audio_pending: true`) — remediated from `ProseFK 16.0 / RawFK 17.1 / 3+syl 20.1% / 116 w/blk` to **`Avg 16.8 w/s | 93 w/blk (cap 115w) | RawFK 14.5 (cap 15.5) | ProseFK 13.5 (cap 15) | 3+syl 13.1% (cap 15%)`** (`0` violations, `0` oral warnings, `89/89` Spec Word-Lock clauses, `65/65` Stage parity, `13/13` Do Now & Spotlight sync), plus KT1–KT3 Workbooks (`12p/16p/16p`) & Markschemes, KT1–KT3 Textbooks (`12p/16p/12p`), Retrieval Companion (`16p + AK 7p · 154 Qs`), 13 lesson PDFs, and `100% FRESH`.
- **Completed Unit 6 (`✅ DONE & PUSHED [9bf245ad7] — Storyteller + Plain English + Counsell Pass (🟢 GREEN)`):** `maos_china` (GCSE Edexcel 1HI0/32, 16/16 lessons, `narrative_audio_pending: true`) — remediated from `ProseFK 16.7 / RawFK 17.2 / 3+syl 19.2%` to **`Avg 17.4 w/s | 84 w/blk (cap 115w) | RawFK 13.8 (cap 15.5) | ProseFK 13.4 (cap 15) | 3+syl 8.8% (cap 15%)`** (`0` violations, `0` oral warnings, `124/124` Spec Word-Lock clauses, `80/80` Stage parity, `16/16` Do Now & Spotlight sync), plus KT1–KT4 Workbooks (`20p` each) & `80p` Master Workbook + Markschemes, KT1–KT4 Textbooks (`12p` each), `28p` Master Textbook, Retrieval Companion (`20p + AK 8p · 190 Qs`), 16 lesson PDFs, and `100% FRESH`.
- **Completed Unit 7 (`✅ DONE — Storyteller + Plain English + Counsell Pass (🟢 GREEN)`):** `russia_soviet_union` (GCSE Edexcel 1HI0/30, 16/16 lessons, `narrative_audio_pending: true`) — remediated from `ProseFK 15.6 / RawFK 16.5 / 3+syl 20.1% / 91w/blk` to **`Avg 16.4 w/s | 87 w/blk (cap 115w) | RawFK 14.3 (cap 15.5) | ProseFK 13.5 (cap 15) | 3+syl 12.7% (cap 15%)`** (`0` violations, `0` oral warnings, `125/125` Spec Word-Lock clauses, `0` off-spec exam stems, `80/80` Stage parity, `16/16` Do Now & Spotlight sync), plus KT1–KT4 Workbooks & Markschemes (`20p` each), KT1–KT4 Textbooks (`12p` each), Retrieval Companion (`20p + AK 8p · 190 Qs`), 16 lesson PDFs, and `100% FRESH`.
- **Completed Unit 8 (`✅ DONE — Storyteller + Plain English + Counsell Pass (🟢 GREEN)`):** `ocr_cleopatra` (GCSE OCR J198/02-C, 12/12 lessons, `narrative_audio_pending: true`) — remediated from `ProseFK 15.4 / RawFK 16.8 / 3+syl 20.9% / 104w/blk` to **`Avg 17.0 w/s | 99 w/blk (cap 115w) | RawFK 14.1 (cap 15.5) | ProseFK 12.8 (cap 15) | 3+syl 13.7% (cap 15%)`** (`0` violations, `0` oral warnings, `62/62` Spec Word-Lock clauses, `0` off-spec exam stems, `60/60` Stage parity, `12/12` Do Now & Spotlight sync), plus KT1–KT4 Workbooks (`48p` total) & Markschemes (`5` PDFs), `28p` Master Textbook, Retrieval Companion (`16p + AK 6p · 142 Qs`), 12 lesson PDFs, and `100% FRESH`.
- **Completed Unit 9 (`✅ DONE — Storyteller + Plain English (🟢 GREEN)`):** `ks2_romans` (KS2 Primary, 6/6 lessons, `narrative_audio_pending: true`) — remediated from `ProseFK 13.0 / RawFK 13.7 / 3+syl 12.6% / 78w/blk` to **`Avg 12.8 w/s | 73 w/blk (cap 85w) | RawFK 11.4 (cap 12) | ProseFK 10.8 (cap 11.5) | 3+syl 7.9% (cap 10.5%)`** (`0` violations, `0` oral warnings, `18/18` Stage parity, `6/6` Do Now & Spotlight sync), plus `16p` Structured Spine Workbook, `16p` Pupil Workbook, `6p` Teacher SOW Guide, Retrieval Companion (`4p + AK 2p · 30 Qs`), 6 lesson PDFs, and `100% FRESH`.
- **Completed Unit 10 (`✅ DONE — Storyteller + Plain English + Counsell Pass (🟢 GREEN)`):** `cold_war` (KS3 Year 9, 7/7 lessons, `narrative_audio_pending: true`) — remediated from `ProseFK 15.5 / RawFK 16.5 / 3+syl 17.8% / 101w/blk` to **`Avg 15.5 w/s | 90 w/blk (cap 105w) | RawFK 12.9 (cap 14) | ProseFK 12.3 (cap 13.5) | 3+syl 9.1% (cap 13%)`** (`0` violations, `0` oral warnings, `35/35` Stage parity, `7/7` Do Now & Spotlight sync), plus `20p` Workbook, `16p` Master Textbook, Retrieval Companion (`12p + AK 4p · 82 Qs`), 7 lesson PDFs, and `100% FRESH`.

## Full Unit Triage Snapshot (Pre-Pilot Baseline)

```text
🎯 WHOLE-HUB PUBLISHER-CALIBRATED TRIAGE (RED / AMBER / GREEN)

=== GCSE (Ages 14–16) (ProseFK <= 15 | FK <= 15.5 | 3+syl <= 15% | Blk <= 115w) ===
  🔴 RED   | edexcel_medicine               | ProseFK 18.2 (cap 15) | RawFK 18.5 | 3+syl 21.7% | 111w/blk | bloat:11 | jarg:28
  🔴 RED   | maos_china                     | ProseFK 16.7 (cap 15) | RawFK 17.2 | 3+syl 19.2% |  89w/blk | bloat: 0 | jarg: 0
  🔴 RED   | gcse_cold_war                  | ProseFK 16.6 (cap 15) | RawFK 17.7 | 3+syl 20.9% | 119w/blk | bloat:39 | jarg: 0
  🔴 RED   | weimar_nazi_germany            | ProseFK 16.6 (cap 15) | RawFK 17.3 | 3+syl 19.3% | 107w/blk | bloat: 8 | jarg: 1
  🟠 AMBER | usa                            | ProseFK 16.3 (cap 15) | RawFK 17.1 | 3+syl 18.4% | 111w/blk | bloat:11 | jarg: 0
  🟠 AMBER | crime_punishment               | ProseFK 16.1 (cap 15) | RawFK 16.6 | 3+syl 18.3% | 106w/blk | bloat:26 | jarg: 0
  🟠 AMBER | aqa_health_people              | ProseFK   16 (cap 15) | RawFK 16.4 | 3+syl 17.8% | 123w/blk | bloat:69 | jarg: 1
  🟠 AMBER | aqa_power_people               | ProseFK   16 (cap 15) | RawFK 16.7 | 3+syl 17.7% | 106w/blk | bloat:15 | jarg: 0
  🔴 RED   | cme_new                        | ProseFK   16 (cap 15) | RawFK 17.1 | 3+syl 20.1% | 116w/blk | bloat:27 | jarg: 0
  🟠 AMBER | ocr_foundations_of_rome        | ProseFK   16 (cap 15) | RawFK 16.9 | 3+syl 19.2% | 114w/blk | bloat:21 | jarg: 0
  🟠 AMBER | aqa_cold_war                   | ProseFK 15.7 (cap 15) | RawFK 16.6 | 3+syl 18.5% | 104w/blk | bloat: 8 | jarg: 0
  🟠 AMBER | aqa_conflict_interwar          | ProseFK 15.7 (cap 15) | RawFK 16.8 | 3+syl 19.4% | 119w/blk | bloat:40 | jarg: 0
  🟠 AMBER | eee                            | ProseFK 15.7 (cap 15) | RawFK 16.6 | 3+syl 16.4% | 107w/blk | bloat: 9 | jarg: 0
  🔴 RED   | russia_soviet_union            | ProseFK 15.6 (cap 15) | RawFK 16.5 | 3+syl 20.1% |  91w/blk | bloat: 1 | jarg: 0
  🟠 AMBER | aqa_america_opportunity        | ProseFK 15.5 (cap 15) | RawFK 16.4 | 3+syl 19.2% | 112w/blk | bloat:25 | jarg: 0
  🟠 AMBER | aqa_norman_england             | ProseFK 15.4 (cap 15) | RawFK 15.8 | 3+syl 13.1% | 107w/blk | bloat:10 | jarg: 0
  🔴 RED   | ocr_cleopatra                  | ProseFK 15.4 (cap 15) | RawFK 16.8 | 3+syl 20.9% | 104w/blk | bloat: 2 | jarg: 0
  🟠 AMBER | migrants_britain               | ProseFK 15.3 (cap 15) | RawFK 16.1 | 3+syl 18.6% | 112w/blk | bloat:22 | jarg: 0
  🟠 AMBER | aqa_conflict_ww1               | ProseFK 15.2 (cap 15) | RawFK   16 | 3+syl 16.3% | 101w/blk | bloat: 2 | jarg: 0
  🟠 AMBER | aqa_elizabethan_england        | ProseFK 15.1 (cap 15) | RawFK 15.9 | 3+syl 16.7% | 110w/blk | bloat:15 | jarg: 0
  🟠 AMBER | richard_and_john               | ProseFK 15.1 (cap 15) | RawFK 15.5 | 3+syl 13.9% | 105w/blk | bloat:10 | jarg: 0
  🟠 AMBER | aqa_germany                    | ProseFK   15 (cap 15) | RawFK 15.6 | 3+syl 18.1% | 115w/blk | bloat:27 | jarg: 0
  🟠 AMBER | henry_viii_ministers           | ProseFK   15 (cap 15) | RawFK 15.5 | 3+syl 15.9% | 111w/blk | bloat:17 | jarg: 0
  🟠 AMBER | ocr_alexander                  | ProseFK 14.8 (cap 15) | RawFK 16.3 | 3+syl   18% | 104w/blk | bloat: 4 | jarg: 0
  🟠 AMBER | warfare_british_society        | ProseFK 14.8 (cap 15) | RawFK 15.2 | 3+syl 15.3% |  86w/blk | bloat: 0 | jarg: 0
  🟢 GREEN | anglo_saxon_norman             | ProseFK 14.7 (cap 15) | RawFK 15.2 | 3+syl 12.7% | 105w/blk | bloat: 8 | jarg: 0
  🟠 AMBER | ocr_persian_empire             | ProseFK 14.5 (cap 15) | RawFK 15.5 | 3+syl 13.3% | 106w/blk | bloat:10 | jarg: 0

=== KS3 (Ages 11–14) (ProseFK <= 13.5 | FK <= 14 | 3+syl <= 13% | Blk <= 105w) ===
  🔴 RED   | great_war_part2                | ProseFK 16.3 (cap 13.5) | RawFK 16.9 | 3+syl 20.7% |  88w/blk | bloat: 0 | jarg: 1
  🔴 RED   | cold_war                       | ProseFK 15.5 (cap 13.5) | RawFK 16.5 | 3+syl 17.8% | 101w/blk | bloat: 2 | jarg: 0
  🔴 RED   | industrialisation_and_empire   | ProseFK 15.4 (cap 13.5) | RawFK 15.7 | 3+syl 15.4% | 100w/blk | bloat: 2 | jarg: 0
  🔴 RED   | second_british_empire          | ProseFK 15.3 (cap 13.5) | RawFK 15.9 | 3+syl   15% | 101w/blk | bloat: 3 | jarg: 0
  🔴 RED   | the_shoah                      | ProseFK 15.2 (cap 13.5) | RawFK 15.8 | 3+syl 15.7% | 100w/blk | bloat: 3 | jarg: 0
  🔴 RED   | australia                      | ProseFK   15 (cap 13.5) | RawFK 15.8 | 3+syl   16% | 103w/blk | bloat: 6 | jarg: 0
  🟠 AMBER | post_war_britain               | ProseFK 14.8 (cap 13.5) | RawFK 15.6 | 3+syl 17.3% |  95w/blk | bloat: 1 | jarg: 0
  🟠 AMBER | great_war                      | ProseFK 14.7 (cap 13.5) | RawFK 15.6 | 3+syl 15.9% |  95w/blk | bloat: 0 | jarg: 0
  🟠 AMBER | first_british_empire           | ProseFK 14.5 (cap 13.5) | RawFK 15.3 | 3+syl   15% |  99w/blk | bloat: 5 | jarg: 0
  🟠 AMBER | water_and_sanitation           | ProseFK 14.3 (cap 13.5) | RawFK 14.7 | 3+syl 12.4% |  82w/blk | bloat: 0 | jarg: 2
  🟠 AMBER | monarchy_religion_power        | ProseFK 13.8 (cap 13.5) | RawFK 14.8 | 3+syl 15.4% |  90w/blk | bloat: 0 | jarg: 0
  🟢 GREEN | medieval_england               | ProseFK 13.5 (cap 13.5) | RawFK   14 | 3+syl 10.4% |  86w/blk | bloat: 0 | jarg: 0

=== KS2 (Ages 7–11) (ProseFK <= 11.5 | FK <= 12 | 3+syl <= 10.5% | Blk <= 85w) ===
  🔴 RED   | ks2_romans                     | ProseFK   13 (cap 11.5) | RawFK 13.7 | 3+syl 12.6% |  78w/blk | bloat: 1 | jarg: 0
  🟠 AMBER | ks2_early_islamic_baghdad      | ProseFK 12.8 (cap 11.5) | RawFK 13.2 | 3+syl 13.7% |  87w/blk | bloat:14 | jarg: 0
  🟠 AMBER | ks2_ancient_egypt              | ProseFK 12.7 (cap 11.5) | RawFK 13.1 | 3+syl 11.2% |  80w/blk | bloat: 0 | jarg: 0
  🟠 AMBER | ks2_crime_and_punishment       | ProseFK 12.6 (cap 11.5) | RawFK   13 | 3+syl 11.4% |  69w/blk | bloat: 0 | jarg: 0
  🟠 AMBER | ks2_ww2                        | ProseFK 12.6 (cap 11.5) | RawFK 13.1 | 3+syl 12.2% |  76w/blk | bloat: 0 | jarg: 0
  🟠 AMBER | ks2_ancient_greece             | ProseFK 12.5 (cap 11.5) | RawFK 13.2 | 3+syl 13.7% |  87w/blk | bloat:13 | jarg: 0
  🟠 AMBER | ks2_kingdom_of_benin           | ProseFK 12.5 (cap 11.5) | RawFK   13 | 3+syl   11% |  78w/blk | bloat: 0 | jarg: 0
  🟠 AMBER | ks2_local_history_detective    | ProseFK 12.5 (cap 11.5) | RawFK 12.8 | 3+syl 11.5% |  65w/blk | bloat: 0 | jarg: 0
  🟠 AMBER | ks2_maya_civilisation          | ProseFK 12.5 (cap 11.5) | RawFK 12.8 | 3+syl 11.3% |  87w/blk | bloat:13 | jarg: 0
  🟠 AMBER | ks2_victorian_britain          | ProseFK 12.5 (cap 11.5) | RawFK   13 | 3+syl 13.4% |  78w/blk | bloat: 0 | jarg: 0
  🟠 AMBER | ks2_anglo_saxons_vikings       | ProseFK   12 (cap 11.5) | RawFK 12.7 | 3+syl   10% |  72w/blk | bloat: 1 | jarg: 0
  🟢 GREEN | ks2_stone_to_iron_age          | ProseFK 11.4 (cap 11.5) | RawFK 11.7 | 3+syl  8.2% |  78w/blk | bloat: 1 | jarg: 0
```
