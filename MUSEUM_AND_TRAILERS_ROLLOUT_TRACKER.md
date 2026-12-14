# HistoryStep — Museum Objects (`v2`) & Gen-2 Unit Trailers Master Rollout Plan

> **Zero-Memory How-To:**
> 1. **Easiest Method:** Open your pinned **`Museum Objects & Trailers Master Dispatcher`** chat and type **`Start <unit_id>`** (or **`next`** / **`status`**). It spawns a dedicated `pro` chat with the exact right Museum-v2 and/or Gen-2 Trailer prompt!
> 2. **Strict Quality Law:** Every unit’s Museum v2 MUST have **6 genuinely unseen, 100% commercial-cleared (`PD / CC0 / OGL`) material-culture artefacts** (zero reuse of any image shown in that unit’s lessons) + a unit **`curatorDebate` (`Claim A vs Claim B`)** + `mysteryClues` + 3 varied `hypotheses`.
> 3. **Narrative Freeze Safety:** Upgrading a unit’s Museum (`src/data/unit_relics.js`) and Unit Trailer (`data/unit_overtures_specs/<unit_id>.json`) **never modifies** `data/<unit_id>.json`, lesson prose, TTS audio, textbooks, or workbooks.

---

## Live Rollout Summary (`58` Units Total)

- **Gold Complete (Museum v2 + Gen-2 Trailer):** `2 / 57` eligible (`medieval_world_connected`, `ks2_ww2`)
- **Wave 1 (Museum v2 DONE — Gen-2 Trailer Only Needed):** `3` units (`interwar_ww2`, `age_of_revolutions`, `us_civil_rights`)
- **Wave 2 (Museum v2 DONE — Upgrade Gen-1 Trailer → Gen-2):** `6` units (`medieval_england`, `water_and_sanitation`, `first_british_empire`, `second_british_empire`, `industrialisation_and_empire`, `australia`)
- **Wave 3 (Legacy v1 Museum — Upgrade to 6 Unseen Objects + Gen-2 Trailer):** `7` units (`monarchy_religion_power`, `great_war`, `great_war_part2`, `edexcel_medicine`, `eee`, `weimar_nazi_germany`, `cme_new`)
- **Wave 4 (No Museum Yet — Build Museum v2 + Gen-2 Trailer):** `39` units (`11` KS2, `2` KS3, `26` GCSE)
- **Permanently Excluded (`1` unit):** `the_shoah` (Zero Atrocity Gamification policy in `EXCLUDED_MUSEUM_UNITS`; keeps solemn Archival Context overture only)

---

## Gold Complete (`2` Done)
| Unit ID | Key Stage | Museum v2 | Gen-2 Trailer | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `medieval_world_connected` | KS3 (Y7) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:15`) | Flagship pilot live on `main` (`784bf3e4d`) |
| `ks2_ww2` | KS2 (Y5–6) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:23`) | Freeze-safe (`data/ks2_ww2.json` untouched); ready to preview & push |

---

## Wave 1 — Museum v2 Already Done (`3` Units: Build Gen-2 Trailer Only)
| Order | Unit ID | Key Stage | Museum v2 | Trailer | Next Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MT-02** | `interwar_ww2` | KS3 | ✅ v2 | ⬜ NONE | Build Gen-2 Museum-Guided Trailer |
| **MT-03** | `age_of_revolutions` | KS3 | ✅ v2 | ⬜ NONE | Build Gen-2 Museum-Guided Trailer |
| **MT-04** | `us_civil_rights` | KS3 | ✅ v2 | ⬜ NONE | Build Gen-2 Museum-Guided Trailer |

---

## Wave 2 — Museum v2 Already Done (`6` Units: Upgrade Gen-1 Trailer → Gen-2)
| Order | Unit ID | Key Stage | Museum v2 | Current Trailer | Next Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MT-05** | `medieval_england` | KS3 | ✅ v2 | Gen-1 | Upgrade to Gen-2 Museum-Guided Trailer |
| **MT-06** | `water_and_sanitation` | KS3 | ✅ v2 | Gen-1 | Upgrade to Gen-2 Museum-Guided Trailer |
| **MT-07** | `first_british_empire` | KS3 | ✅ v2 | Gen-1 | Upgrade to Gen-2 Museum-Guided Trailer |
| **MT-08** | `second_british_empire` | KS3 | ✅ v2 | Gen-1 | Upgrade to Gen-2 Museum-Guided Trailer |
| **MT-09** | `industrialisation_and_empire` | KS3 | ✅ v2 | Gen-1 | Upgrade to Gen-2 Museum-Guided Trailer |
| **MT-10** | `australia` | KS3 | ✅ v2 | Gen-1 | Upgrade to Gen-2 Museum-Guided Trailer |

---

## Wave 3 — Legacy v1 Museum (`7` Remaining: Upgrade to 6 Unseen Objects + `curatorDebate`, Then Gen-2 Trailer)
| Order | Unit ID | Key Stage | Museum | Trailer | Notes / Next Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MT-01** | `ks2_ww2` | KS2 (Y5–6) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:23`) | **DONE** (freeze-safe: `data/ks2_ww2.json` untouched) |
| **MT-11** | `monarchy_religion_power` | KS3 | Legacy v1 | Gen-1 | Replace reused lesson images with 6 unseen + Gen-2 Trailer |
| **MT-12** | `great_war` | KS3 | Legacy v1 | Gen-1 | Replace reused lesson images with 6 unseen + Gen-2 Trailer |
| **MT-13** | `great_war_part2` | KS3 | Legacy v1 | Gen-1 | Replace reused lesson images with 6 unseen + Gen-2 Trailer |
| **MT-14** | `edexcel_medicine` | GCSE | Legacy v1 | Gen-1 | Replace reused lesson images with 6 unseen + Gen-2 Trailer |
| **MT-15** | `eee` | GCSE | Legacy v1 | Gen-1 | Replace reused lesson images with 6 unseen + Gen-2 Trailer |
| **MT-16** | `weimar_nazi_germany` | GCSE | Legacy v1 | ⬜ NONE | Replace reused lesson images with 6 unseen + Gen-2 Trailer |
| **MT-17** | `cme_new` | GCSE | Legacy v1 | ⬜ NONE | Replace reused lesson images with 6 unseen + Gen-2 Trailer (strict UK impartiality) |

---

## Wave 4 — No Museum Yet (`39` Units: Build Museum v2 + Gen-2 Trailer)

### KS2 Primary (`11` Units)
| Unit ID | Museum | Trailer |
| :--- | :--- | :--- |
| `ks2_stone_to_iron_age` | ⬜ NONE | ⬜ NONE |
| `ks2_ancient_egypt` | ⬜ NONE | ⬜ NONE |
| `ks2_ancient_greece` | ⬜ NONE | ⬜ NONE |
| `ks2_romans` | ⬜ NONE | ⬜ NONE |
| `ks2_anglo_saxons_vikings` | ⬜ NONE | ⬜ NONE |
| `ks2_early_islamic_baghdad` | ⬜ NONE | ⬜ NONE |
| `ks2_maya_civilisation` | ⬜ NONE | ⬜ NONE |
| `ks2_kingdom_of_benin` | ⬜ NONE | ⬜ NONE |
| `ks2_crime_and_punishment` | ⬜ NONE | ⬜ NONE |
| `ks2_victorian_britain` | ⬜ NONE | ⬜ NONE |
| `ks2_local_history_detective` | ⬜ NONE | ⬜ NONE |

### KS3 Remaining (`2` Units)
| Unit ID | Museum | Trailer |
| :--- | :--- | :--- |
| `cold_war` | ⬜ NONE | ⬜ NONE |
| `post_war_britain` | ⬜ NONE | Gen-1 |

### GCSE Remaining (`26` Units)
| Unit ID | Museum | Current Trailer |
| :--- | :--- | :--- |
| `crime_punishment` | ⬜ NONE | Gen-1 |
| `migrants_britain` | ⬜ NONE | Gen-1 |
| `warfare_british_society` | ⬜ NONE | Gen-1 |
| `anglo_saxon_norman` | ⬜ NONE | Gen-1 |
| `richard_and_john` | ⬜ NONE | Gen-1 |
| `henry_viii_ministers` | ⬜ NONE | ⬜ NONE |
| `gcse_cold_war` | ⬜ NONE | ⬜ NONE |
| `american_west` | ⬜ NONE | ⬜ NONE |
| `usa` | ⬜ NONE | ⬜ NONE |
| `russia_soviet_union` | ⬜ NONE | Gen-1 |
| `maos_china` | ⬜ NONE | Gen-1 |
| `aqa_norman_england` | ⬜ NONE | Gen-1 |
| `aqa_elizabethan_england` | ⬜ NONE | ⬜ NONE |
| `aqa_health_people` | ⬜ NONE | ⬜ NONE |
| `aqa_power_people` | ⬜ NONE | ⬜ NONE |
| `aqa_migration_empires` | ⬜ NONE | ⬜ NONE |
| `aqa_germany` | ⬜ NONE | ⬜ NONE |
| `aqa_america_opportunity` | ⬜ NONE | Gen-1 |
| `aqa_conflict_ww1` | ⬜ NONE | ⬜ NONE |
| `aqa_conflict_interwar` | ⬜ NONE | ⬜ NONE |
| `aqa_conflict_asia` | ⬜ NONE | Gen-1 |
| `aqa_cold_war` | ⬜ NONE | Gen-1 |
| `ocr_persian_empire` | ⬜ NONE | ⬜ NONE |
| `ocr_alexander` | ⬜ NONE | ⬜ NONE |
| `ocr_foundations_of_rome` | ⬜ NONE | ⬜ NONE |
| `ocr_cleopatra` | ⬜ NONE | ⬜ NONE |
