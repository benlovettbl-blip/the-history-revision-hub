# HistoryStep — Pure-History Gen-2 Unit Trailers & Optional Museum Rollout Plan

> **Zero-Memory How-To & New Commercial Strategy (Updated Dec 2026):**
> 1. **Pure-History Trailers (All Key Stages — Zero Museum App-Plugs):** Every Gen-2 Unit Trailer is a timeless 11-beat (~2:15) BBC-style historical documentary overture using authentic archival plates, concrete artefacts, and `>= 3` visual diptychs. Trailers **MUST NEVER** mention `"your unit museum"`, `"unlockable objects"`, `"Unexpected Museum"`, `"Museum Mystery #X"`, or `"six objects"` in spoken narration, on-screen badges, or Turn & Talk text. On units that have a Museum, `endDilemma.museumCta` stays as a **quiet optional UI button** on the end screen only.
> 2. **GCSE Decoupled from Museums:** Do **NOT** build new Museum v2 collections for the 26 remaining GCSE units. Keep the 4 completed GCSE Museums (`edexcel_medicine`, `eee`, `weimar_nazi_germany`, `cme_new`) as bonus enrichment, and build Wave 4 GCSE Gen-2 Trailers purely from authentic unit/archival plates & artefacts.
> 3. **KS3 & KS2 Optional Museums:** All **15/15 KS3** Museums are 100% complete. For **KS2**, 5/12 Museums are complete; the remaining 7 KS2 units may optionally receive Museum v2 + Pure-History Gen-2 Trailer (zero spoken museum plugs in the trailer).
> 4. **Strict Quality Gates:** Every Gen-2 Trailer MUST pass **`node scripts/audit_trailer_quality.cjs <unit_id> --strict`** (enforces Pure-History zero-app-plug law + Wave 4 hook/closer variety). Any unit with a Museum v2 collection MUST pass **`npm run audit:museum-hypotheses`**.
> 5. **Narrative Freeze Safety:** Authoring/updating a unit’s Trailer (`data/unit_overtures_specs/<unit_id>.json`) or Museum (`src/data/unit_relics.js`) **never modifies** `data/<unit_id>.json`, lesson prose, TTS audio, textbooks, or workbooks.

---

## Live Rollout Summary (`58` Units Total)

- **Pure-History Gen-2 Trailers Complete:** `37 / 57` eligible (`100%` of KS3 [15/15], `100%` of KS2 [12/12], `10/30` GCSE) — all 37 de-branded so zero trailers plug the Museum in audio or badges!
- **Wave 4A — KS2 Remaining (`0` Units):** ✅ Complete (`100%` of KS2 done — KS2 Museum v2 + Pure-History Gen-2 Trailer)
- **Wave 4B — GCSE Remaining (`20` Units):** **Pure-History Gen-2 Trailer ONLY** (zero Museum v2 build required!)
- **Permanently Excluded (`1` unit):** `the_shoah` (Zero Atrocity Gamification policy in `EXCLUDED_MUSEUM_UNITS`; keeps solemn Archival Context overture only)

---

## Complete — Pure-History Gen-2 Trailers (`37` Done)
| Unit ID | Key Stage | Gen-2 Trailer (Pure History) | Optional Museum v2 | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `medieval_world_connected` | KS3 (Y7) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Flagship pilot; pure-history narration + quiet end-screen CTA |
| `ks2_ww2` | KS2 (Y5–6) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Freeze-safe; pure-history narration + quiet end-screen CTA |
| `interwar_ww2` | KS3 (Y9) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `age_of_revolutions` | KS3 (Y8) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `us_civil_rights` | KS3 (Y9) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `medieval_england` | KS3 (Y7) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `water_and_sanitation` | KS3 (Y7) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `first_british_empire` | KS3 (Y8) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `second_british_empire` | KS3 (Y8) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `industrialisation_and_empire` | KS3 (Y8) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `australia` | KS3 (Y8) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `cold_war` | KS3 (Y9) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `post_war_britain` | KS3 (Y9) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `great_war` | KS3 (Y9) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `monarchy_religion_power` | KS3 (Y8) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `great_war_part2` | KS3 (Y9) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `edexcel_medicine` | GCSE (Edexcel P1) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `eee` | GCSE (Edexcel P2) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `weimar_nazi_germany` | GCSE (Edexcel P3) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | 1918–1939 spec-locked; pure-history narration + quiet end-screen CTA |
| `cme_new` | GCSE (Edexcel P2) | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Strict UK impartiality; pure-history narration + quiet end-screen CTA |
| `ks2_stone_to_iron_age` | KS2 | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `ks2_ancient_egypt` | KS2 | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `ks2_ancient_greece` | KS2 | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `ks2_romans` | KS2 | ✅ Gen-2 (De-branded) | ✅ Bonus v2 (6 unseen) | Pure-history narration + quiet end-screen CTA |
| `ks2_anglo_saxons_vikings` | KS2 | ✅ Gen-2 (Pure History) | ✅ Bonus v2 (6 unseen) | Pure-history narration (`2:55`) + quiet end-screen CTA |
| `ks2_early_islamic_baghdad` | KS2 | ✅ Gen-2 (Pure History) | ✅ Bonus v2 (6 unseen) | Pure-history narration (`3:05`) + quiet end-screen CTA |
| `ks2_maya_civilisation` | KS2 | ✅ Gen-2 (Pure History) | ✅ Bonus v2 (6 unseen) | Pure-history narration (`3:13`) + quiet end-screen CTA |
| `ks2_kingdom_of_benin` | KS2 | ✅ Gen-2 (Pure History) | ✅ Bonus v2 (6 unseen) | Pure-history narration (`3:05`) + quiet end-screen CTA |
| `ks2_crime_and_punishment` | KS2 | ✅ Gen-2 (Pure History) | ✅ Bonus v2 (6 unseen) | Pure-history narration (`3:04`) + quiet end-screen CTA |
| `ks2_victorian_britain` | KS2 | ✅ Gen-2 (Pure History) | ✅ Bonus v2 (6 unseen) | Pure-history narration (`3:05`) + quiet end-screen CTA |
| `ks2_local_history_detective` | KS2 | ✅ Gen-2 (Pure History) | ✅ Bonus v2 (6 unseen) | Pure-history narration (`2:55`) + quiet end-screen CTA |
| `crime_punishment` | GCSE (Edexcel P1) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:25`), 5 KTs, zero `museumCta` |
| `migrants_britain` | GCSE (Edexcel P1) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:34`), 5 KTs, zero `museumCta` |
| `warfare_british_society` | GCSE (Edexcel P1) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:21`), 5 KTs, zero `museumCta` |
| `anglo_saxon_norman` | GCSE (Edexcel P2) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:27`), 3 KTs, zero `museumCta` |
| `richard_and_john` | GCSE (Edexcel P2) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:37`), 3 KTs, zero `museumCta` |
| `henry_viii_ministers` | GCSE (Edexcel P2) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:53`), 3 KTs, zero `museumCta` |

---

## Wave 4A — ✅ Complete (`0` Remaining)
All 12 KS2 units (`100%`) now have KS2 Museum v2 collections and Pure-History Gen-2 Trailers (listed in the Complete table above).

---

## Wave 4B — GCSE Remaining (`20` Units: Pure-History Gen-2 Trailer ONLY — Zero Museum Build)
| Unit ID | Current Trailer | Museum Policy |
| :--- | :--- | :--- |
| `gcse_cold_war` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `american_west` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `usa` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `russia_soviet_union` | Gen-1 | 🚫 Skipped (Pure-History Trailer Only) |
| `maos_china` | Gen-1 | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_norman_england` | Gen-1 | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_elizabethan_england` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_health_people` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_power_people` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_migration_empires` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_germany` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_america_opportunity` | Gen-1 | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_conflict_ww1` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_conflict_interwar` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_conflict_asia` | Gen-1 | 🚫 Skipped (Pure-History Trailer Only) |
| `aqa_cold_war` | Gen-1 | 🚫 Skipped (Pure-History Trailer Only) |
| `ocr_persian_empire` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `ocr_alexander` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `ocr_foundations_of_rome` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
| `ocr_cleopatra` | ⬜ NONE | 🚫 Skipped (Pure-History Trailer Only) |
