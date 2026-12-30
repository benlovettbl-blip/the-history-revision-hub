# HistoryStep — Pure-History Gen-2 Unit Trailers & Optional Museum Rollout Plan

> **Zero-Memory How-To & New Commercial Strategy (Updated Dec 2026):**
> 1. **Pure-History Trailers (All Key Stages — Zero Museum App-Plugs):** Every Gen-2 Unit Trailer is a timeless 11-beat (~2:15) BBC-style historical documentary overture using authentic archival plates, concrete artefacts, and `>= 3` visual diptychs. Trailers **MUST NEVER** mention `"your unit museum"`, `"unlockable objects"`, `"Unexpected Museum"`, `"Museum Mystery #X"`, or `"six objects"` in spoken narration, on-screen badges, or Turn & Talk text. On units that have a Museum, `endDilemma.museumCta` stays as a **quiet optional UI button** on the end screen only.
> 2. **GCSE Decoupled from Museums:** Do **NOT** build new Museum v2 collections for the 26 remaining GCSE units. Keep the 4 completed GCSE Museums (`edexcel_medicine`, `eee`, `weimar_nazi_germany`, `cme_new`) as bonus enrichment, and build Wave 4 GCSE Gen-2 Trailers purely from authentic unit/archival plates & artefacts.
> 3. **KS3 & KS2 Optional Museums:** All **15/15 KS3** Museums are 100% complete. For **KS2**, 5/12 Museums are complete; the remaining 7 KS2 units may optionally receive Museum v2 + Pure-History Gen-2 Trailer (zero spoken museum plugs in the trailer).
> 4. **Strict Quality Gates:** Every Gen-2 Trailer MUST pass **`node scripts/audit_trailer_quality.cjs <unit_id> --strict`** (enforces Pure-History zero-app-plug law + Wave 4 hook/closer variety). Any unit with a Museum v2 collection MUST pass **`npm run audit:museum-hypotheses`**.
> 5. **Narrative Freeze Safety:** Authoring/updating a unit’s Trailer (`data/unit_overtures_specs/<unit_id>.json`) or Museum (`src/data/unit_relics.js`) **never modifies** `data/<unit_id>.json`, lesson prose, TTS audio, textbooks, or workbooks.

---

## Live Rollout Summary (`71` Units Total)

- **Pure-History Gen-2 Trailers Complete:** **`70 / 70` eligible (`100%` COMPLETE!)** — `100%` of KS3 (`15/15`), `100%` of KS2 (`12/12`), `100%` of GCSE (`32/32`: Edexcel `17/17`, AQA `11/11`, OCR Ancient History `4/4`), `100%` of Cambridge IGCSE (`5/5`), and `100%` of Edexcel IGCSE (`6/6`) — all 70 de-branded with zero Museum plugs in audio or badges!
- **Wave 4A — KS2 Remaining (`0` Units):** ✅ Complete (`100%` of KS2 done — KS2 Museum v2 + Pure-History Gen-2 Trailer)
- **Wave 4B — GCSE Remaining (`0` Units):** ✅ Complete (`100%` of eligible GCSE units done — Pure-History Gen-2 Trailers ONLY)
- **Permanently Excluded (`1` unit):** `the_shoah` (Zero Atrocity Gamification policy in `EXCLUDED_MUSEUM_UNITS`; keeps solemn Archival Context overture only)

---

## Complete — Pure-History Gen-2 Trailers (`70` / `70` Done — 100%)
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
| `gcse_cold_war` | GCSE (Edexcel P2) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:45`), 3 KTs, zero `museumCta` |
| `american_west` | GCSE (Edexcel P2) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:50`), 3 KTs, zero `museumCta` |
| `british_america` | GCSE (Edexcel P2) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`3:16`), 11 beats, 3-map spine (`1713→1763→1783`), 5 diptychs, zero `museumCta` |
| `usa` | GCSE (Edexcel P3) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:22`), 4 KTs, zero `museumCta` |
| `russia_soviet_union` | GCSE (Edexcel P3) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:40`), 4 KTs, zero `museumCta` |
| `maos_china` | GCSE (Edexcel P3) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:51`), 4 KTs, zero `museumCta` |
| `aqa_norman_england` | GCSE (AQA 2B/A) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:46`), 4 Parts/HE, `aqanorm_unit_cover`, zero `museumCta` |
| `aqa_elizabethan_england` | GCSE (AQA 2B/C) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:54`), 4 Parts/HE, zero `museumCta` |
| `aqa_health_people` | GCSE (AQA 2A/A) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`3:00`), 4 Parts, zero `museumCta` |
| `aqa_power_people` | GCSE (AQA 2A/B) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:36`), 4 Parts, zero `museumCta` |
| `aqa_migration_empires` | GCSE (AQA 2A/C) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:42`), global empire/migration map, zero `museumCta` |
| `aqa_germany` | GCSE (AQA 1A/B) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:57`), 3 Parts (1890–1945), B11 fixed to 1945 Reichstag ruins, zero `museumCta` |
| `aqa_america_opportunity` | GCSE (AQA 1A/D) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:52`), 3 Parts (1920–73), zero `museumCta` |
| `aqa_conflict_ww1` | GCSE (AQA 1B/A) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:45`), Europe 1914 Alliances + Schlieffen maps, zero `museumCta` |
| `aqa_conflict_interwar` | GCSE (AQA 1B/B) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`3:18`), Versailles 1919 + Expansion 1936–39 maps, zero `museumCta` |
| `aqa_conflict_asia` | GCSE (AQA 1B/E) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`3:21`), Korea + Vietnam cinema maps, `aqaca_unit_cover`, zero `museumCta` |
| `aqa_cold_war` | GCSE (AQA 1B/C) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`3:02`), Iron Curtain + Cuba 1962 maps, `aqacw_unit_cover`, zero `museumCta` |
| `ocr_persian_empire` | GCSE (OCR J198/01) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`3:16`), 4 KTs, Royal Road + Aegean Wars maps, zero `museumCta` |
| `ocr_alexander` | GCSE (OCR J198/01) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`3:25`), 4 KTs, 2-map campaign spine (`334–323 BC`), zero `museumCta` |
| `ocr_foundations_of_rome` | GCSE (OCR J198/02) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`2:51`), 4 KTs (753–440 BC), zero `museumCta` |
| `ocr_cleopatra` | GCSE (OCR J198/02) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`3:01`), 4 KTs, Eastern Med/Actium map, zero `museumCta` |
| `spain_new_world` | GCSE (Edexcel P2) | ✅ Gen-2 (Pure History) | 🚫 GCSE — No Museum | Pure-history narration (`3:08`), 11 beats, 2-map spine (`1492→1555`), Act III New Laws drop, zero `museumCta` |
| `cie_20c_core` | IGCSE (CIE 0470) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`3:19`), 4-map Europe/Cuba spine, `D:4/S:7` |
| `cie_germany` | IGCSE (CIE 0470) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`2:57`), Versailles 1919 map, White Rose drop, `D:6/S:5` |
| `cie_russia` | IGCSE (CIE 0470) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`3:09`), B1→B2 pull-back restored, Brest-Litovsk/Civil War map, `D:6/S:5` |
| `cie_usa` | IGCSE (CIE 0470) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`3:16`), full-bleed Migrant Mother Act III drop, `D:7/S:4` |
| `cie_ww1` | IGCSE (CIE 0470) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`2:55`), Schlieffen Plan map, 11 beats |
| `igcse_edexcel_cold_war` | IGCSE (Edexcel 4HI1) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`3:00`), Iron Curtain + Cuba 1962 maps, `D:4/S:7` |
| `igcse_edexcel_germany` | IGCSE (Edexcel 4HI1) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`3:06`), Versailles 1919 map, White Rose drop, `D:6/S:5` |
| `igcse_edexcel_medicine` | IGCSE (Edexcel 4HI1) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`2:57`), John Snow 1854 map, 11 beats |
| `igcse_edexcel_usa` | IGCSE (Edexcel 4HI1) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`3:19`), full-bleed Migrant Mother Act III drop, `D:7/S:4` |
| `igcse_edexcel_ussr` | IGCSE (Edexcel 4HI1) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`3:18`), Stalin era arc, `D:6/S:5` |
| `igcse_edexcel_ww1` | IGCSE (Edexcel 4HI1) | ✅ Gen-2 (Pure History) | 🚫 IGCSE — No Museum | Pure-history narration (`2:54`), Europe 1914 Alliances + Schlieffen maps, `D:6/S:5` |

---

## Wave 4A — ✅ Complete (`0` Remaining)
All 12 KS2 units (`100%`) now have KS2 Museum v2 collections and Pure-History Gen-2 Trailers (listed in the Complete table above).

---

## Wave 4B — ✅ Complete (`0` Remaining)
All 32 eligible GCSE units (`100%`: 17 Edexcel, 11 AQA, 4 OCR Ancient History) + 11 IGCSE units (`5` Cambridge IGCSE, `6` Edexcel IGCSE) now have Pure-History Gen-2 Trailers (listed in the Complete table above). Only `the_shoah` remains permanently excluded from gamification under the Zero Atrocity Gamification policy (keeping its solemn Archival Context overture).
