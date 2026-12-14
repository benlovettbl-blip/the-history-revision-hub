# HistoryStep — Museum Objects (`v2`) & Gen-2 Unit Trailers Master Rollout Plan

> **Zero-Memory How-To:**
> 1. **Easiest Method:** Open your pinned **`Museum Objects & Trailers Master Dispatcher`** chat and type **`Start <unit_id>`** (or **`next`** / **`status`**). It spawns a dedicated `pro` chat with the exact right Museum-v2 and/or Gen-2 Trailer prompt!
> 2. **Strict Quality Law:** Every unit’s Museum v2 MUST have **6 genuinely unseen, 100% commercial-cleared (`PD / CC0 / OGL`) material-culture artefacts** (zero reuse of any image shown in that unit’s lessons) + a unit **`curatorDebate` (`Claim A vs Claim B`)** + `mysteryClues` + 3 varied `hypotheses`, and MUST pass **`npm run audit:museum-hypotheses`** before finishing.
> 3. **Narrative Freeze Safety:** Upgrading a unit’s Museum (`src/data/unit_relics.js`) and Unit Trailer (`data/unit_overtures_specs/<unit_id>.json`) **never modifies** `data/<unit_id>.json`, lesson prose, TTS audio, textbooks, or workbooks.
> 4. **Wave 4 Hook & Closer Variety Law:** Every Wave 4+ unit MUST also pass **`node scripts/audit_trailer_quality.cjs <unit_id> --strict`** (bans Beat 1 `"Picture...right?"` & Beat 10 `"simple story"`, requires Beat 10 museum object & `5+/6` objects teased, `1` `isSynthesisExhibit`, unique `lessonIndex`, `curatorDebate.title`).

---

## Live Rollout Summary (`58` Units Total)

- **Gold Complete (Museum v2 + Gen-2 Trailer):** `20 / 57` eligible (`medieval_world_connected`, `ks2_ww2`, `interwar_ww2`, `age_of_revolutions`, `us_civil_rights`, `medieval_england`, `water_and_sanitation`, `first_british_empire`, `second_british_empire`, `industrialisation_and_empire`, `australia`, `cold_war`, `post_war_britain`, `great_war`, `monarchy_religion_power`, `great_war_part2`, `edexcel_medicine`, `eee`, `weimar_nazi_germany`, `cme_new`) — **100% of eligible KS3 & Legacy v1 units complete!**
- **Wave 1 (Museum v2 DONE — Gen-2 Trailer Only Needed):** `0` units (`✅ Complete`)
- **Wave 2 (Museum v2 DONE — Upgrade Gen-1 Trailer → Gen-2):** `0` units (`✅ Complete`)
- **Wave 3 (Legacy v1 Museum — Upgrade to 6 Unseen Objects + Gen-2 Trailer):** `0` units (`✅ Complete`)
- **Wave 4 (No Museum Yet — Build Museum v2 + Gen-2 Trailer):** `37` units (`11` KS2, `0` KS3, `26` GCSE)
- **Permanently Excluded (`1` unit):** `the_shoah` (Zero Atrocity Gamification policy in `EXCLUDED_MUSEUM_UNITS`; keeps solemn Archival Context overture only)

---

## Gold Complete (`20` Done)
| Unit ID | Key Stage | Museum v2 | Gen-2 Trailer | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `medieval_world_connected` | KS3 (Y7) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:15`) | Flagship pilot live on `main` (`784bf3e4d`) |
| `ks2_ww2` | KS2 (Y5–6) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:23`) | Freeze-safe (`data/ks2_ww2.json` untouched); ready to preview & push |
| `interwar_ww2` | KS3 (Y9) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:21`) | Wave 1 automated batch — 3 diptychs, R2 synced, Puppeteer & audits passed |
| `age_of_revolutions` | KS3 (Y8) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:18`) | Wave 1 automated batch — 3 diptychs, R2 synced, Puppeteer & audits passed |
| `us_civil_rights` | KS3 (Y9) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:21`) | Wave 1 automated batch — 3 diptychs, R2 synced, Puppeteer & audits passed |
| `medieval_england` | KS3 (Y7) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:13`) | Wave 2 upgrade (`med_unit_cover`) — 3 diptychs, R2 synced, Puppeteer & audits passed |
| `water_and_sanitation` | KS3 (Y7) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:17`) | Wave 2 upgrade (`was_unit_cover`) — 3 diptychs, R2 synced, Puppeteer & audits passed |
| `first_british_empire` | KS3 (Y8) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:25`) | Wave 2 upgrade (`fbe_unit_cover`) — 3 diptychs, R2 synced, Puppeteer & audits passed |
| `second_british_empire` | KS3 (Y8) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:17`) | Wave 2 upgrade (`sbe_unit_cover`) — 3 diptychs, R2 synced, Puppeteer & audits passed |
| `industrialisation_and_empire` | KS3 (Y8) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:21`) | Wave 2 upgrade (`iae_unit_cover`) — 3 diptychs, R2 synced, Puppeteer & audits passed |
| `australia` | KS3 (Y8) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:20`) | Wave 2 upgrade (`aus_unit_cover`) — 3 diptychs, R2 synced, Puppeteer & audits passed |
| `cold_war` | KS3 (Y9) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:09`) | Wave 2.5 (`cold_war_unit_cover`) — 3 diptychs, R2 synced, direct Museum CTA deep-link verified |
| `post_war_britain` | KS3 (Y9) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:26`) | Wave 2.5 (`pwb_unit_cover`) — 3 diptychs, R2 synced, direct Museum CTA deep-link verified |
| `great_war` | KS3 (Y9) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:15`) | Wave 2.5 (`gw1_unit_cover`) — 3 diptychs, R2 synced, direct Museum CTA deep-link verified |
| `monarchy_religion_power` | KS3 (Y8) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:24`) | Wave 3A (`mrp_unit_cover`) — 6 new commercial-cleared artefacts, Rights PDF + R2 synced, Puppeteer verified |
| `great_war_part2` | KS3 (Y9) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:26`) | Wave 3A (`gw2_unit_cover`) — 6 new commercial-cleared artefacts, Rights PDF + R2 synced, Puppeteer verified |
| `edexcel_medicine` | GCSE (Edexcel P1) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:26`) | Wave 3B (`edexcel_medicine_unit_cover`) — 6 new commercial-cleared artefacts, Rights PDF + R2 synced, Puppeteer verified |
| `eee` | GCSE (Edexcel P2) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:19`) | Wave 3B (`eee_unit_cover`) — 6 new commercial-cleared artefacts, Rights PDF + R2 synced, Puppeteer verified |
| `weimar_nazi_germany` | GCSE (Edexcel P3) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:14`) | Wave 3B (`weimar_nazi_germany_unit_cover`, 1918–1939 spec-locked) — 6 new commercial-cleared artefacts, Rights PDF + R2 synced, Puppeteer verified |
| `cme_new` | GCSE (Edexcel P2) | ✅ v2 (6 unseen) | ✅ Gen-2 (`2:25`) | Wave 3B (`cme_new_unit_cover`, strict UK impartiality) — 6 new commercial-cleared artefacts, Rights PDF + R2 synced, Puppeteer verified |

---

## Wave 1 — ✅ Complete (`0` Remaining)
All 3 Wave 1 units (`interwar_ww2` **MT-02**, `age_of_revolutions` **MT-03**, `us_civil_rights` **MT-04**) are now **Gold Complete** above.

---

## Wave 2 — ✅ Complete (`0` Remaining)
All 6 Wave 2 units (`medieval_england` **MT-05**, `water_and_sanitation` **MT-06**, `first_british_empire` **MT-07**, `second_british_empire` **MT-08**, `industrialisation_and_empire` **MT-09**, `australia` **MT-10**) are now **Gold Complete** above.

---

## Wave 3 — ✅ Complete (`0` Remaining)
All 8 Wave 3 units (`ks2_ww2` **MT-01**, `monarchy_religion_power` **MT-11**, `great_war` **MT-12**, `great_war_part2` **MT-13**, `edexcel_medicine` **MT-14**, `eee` **MT-15**, `weimar_nazi_germany` **MT-16**, `cme_new` **MT-17**) are now **Gold Complete** above.

---

## Wave 4 — No Museum Yet (`37` Units: Build Museum v2 + Gen-2 Trailer)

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

### KS3 Remaining (`0` Units — ✅ Complete)
Both `cold_war` (`2:09`) and `post_war_britain` (`2:26`) are now **Gold Complete** above.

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
