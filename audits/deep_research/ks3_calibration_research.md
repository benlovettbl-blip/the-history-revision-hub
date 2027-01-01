# KS3 History Writing Models — Double-Blind Standardisation Research Report (2027)

- **Generated:** 2027-01-01
- **Model:** `gemini-4-neon` (50%-off Batch mode, strictly double-blind — all tier keys, titles, word counts, and HistoryStep labels stripped prior to marking)
- **Scope:** **20 tiered KS3 units** (`120` stratified scripts: `2` Building, `2` Developing, `2` Top Model ★ per unit across Years 7, 8, and 9)
- **Plain-Only KS3 Units Logged (Not Yet Tiered):** None — **completed 1 Jan 2027** (`pre_1066_britain`, `medieval_lives_and_wars`, `ks3_local_history_detective` all authored to 3-tier parity; `early_modern_empires` & `russia_china_revolutions` calibrated & onboarded → **`23/23` units / `135/135` tasks PASS** `audit_model_calibration.cjs --ks3 --strict`).
- **Batch Usage:** `115,878` input · `24,214` output · `190,207` thought tokens (~`£0.95` Batch)
- **TTS Spend:** **`£0.00`** (`0` `narrative_blocks` edited)

---

## 1. Headline Concordance

| Metric | Result | Share |
| :--- | ---: | ---: |
| **Total Scripts Scored (0 Parse Errors)** | `120 / 120` | `100.0%` |
| **Exact Tier Match (`Building` / `Developing` / `Top Model`)** | `106 / 120` | **`88.3%`** |
| **Adjacent Tier Match (±1)** | `119 / 120` | **`99.2%`** |
| **2-Step Inversions (`Top Model` → `Building`)** | `1 / 120` | `0.8%` *(repaired: `KS3-093`)* |
| **HIGH Defects** | `1` | `0.8%` *(repaired)* |
| **MED Defects** | `27` | `22.5%` *(11 genuine factual/jargon fixes applied)* |
| **Age-Appropriateness Jargon Flags (`too_advanced_jargon`)** | `2` | `1.7%` *(both in `russia_china_revolutions` L6 — repaired)* |

---

## 2. Breakdown by Year Group, Stem & Truth Tier

### By Year Group
| Year Group | n | Exact | Exact % | Adjacent (±1) | HIGH | MED |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Year 7** | 48 | 45 | **93.8%** | 48 (100.0%) | 0 | 6 |
| **Year 8** | 36 | 31 | **86.1%** | 36 (100.0%) | 0 | 9 |
| **Year 9** | 36 | 30 | **83.3%** | 35 (97.2%) | 1 | 12 |

### By KS3 Stem Type
| Stem | n | Exact | Exact % | Adjacent (±1) | HIGH | MED |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `ks3_causal_explain` | 30 | 29 | **96.7%** | 30 (100.0%) | 0 | 2 |
| `ks3_short_explain` | 37 | 35 | **94.6%** | 37 (100.0%) | 0 | 8 |
| `ks3_narrative` | 2 | 2 | **100.0%** | 2 (100.0%) | 0 | 2 |
| `ks3_judgement_essay` | 34 | 27 | **79.4%** | 34 (100.0%) | 0 | 8 |
| `ks3_source_interp` | 17 | 13 | **76.5%** | 16 (94.1%) | 1 | 7 |

### By Labelled Truth Tier
| Truth Tier | n | Exact | Exact % | Adjacent (±1) | HIGH | MED |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Building** | 40 | 40 | **100.0%** | 40 (100.0%) | 0 | 4 |
| **Developing** | 40 | 33 | **82.5%** | 40 (100.0%) | 0 | 14 |
| **Top Model ★** | 40 | 33 | **82.5%** | 39 (97.5%) | 1 | 9 |

---

## 3. Verified Repairs Applied (12 Genuine Defects — `£0.00` TTS)

All edits strictly updated `lesson.tasks[].model_tiers` (plus root `model`/`model_answer` parity) and mirrored to `public/data/`.

1. **`the_shoah` · `lesson_3` (`KS3-093`, HIGH / 2-step inversion):** Prompt & all 3 tiers cited `Sources A and B` (actually Heydrich's Schnellbrief & armband decree) while discussing the 1941 diary extract & Emanuel Ringelblum's Oneg Shabbat archive (`Sources D and E`). Repaired to cite **Sources D and E** accurately, including Aug 1942 tin boxes vs Feb 1943 aluminium milk cans. *(All other 6 lessons in `the_shoah.json` verified aligned.)*
2. **`russia_china_revolutions` · `l6_comparing_revolutions_1900_1976` (`KS3-117` & `KS3-120`, MED / Jargon):** Stripped A-Level/AI phrasing (`totalitarian command economies`, `agency from below`, `both lenses are essential`) in `tier_developing`/`tier_top` and grounded directly in **Source A** (Mukhina's 1937 monument) and **Source B** (1966 Hunan barefoot doctors).
3. **`post_war_britain` · `lesson_3` (`KS3-111`, MED / Factual):** Separated independent June 1948 Windrush arrivals from the NHS (launched July 1948) and 1950s NHS/London Transport/British Rail recruitment drives; sharpened 1948 British Nationality Act CUKC wording.
4. **`us_civil_rights` · `l5_selma_voting_rights` (`KS3-108`, MED / Chronology):** Distinguished Fannie Lou Hamer's June 1963 Winona jail beating from her August 1964 DNC testimony and named the **1964 Civil Rights Act** in full.
5. **`us_civil_rights` · `l6_malcolm_x_black_power` (`KS3-104`, MED / Geography):** Clarified **Watts in Los Angeles** alongside northern urban districts (Chicago, Detroit).
6. **`ks3_migration_britain` · `l6_island_of_migrants_debate` (`KS3-009`, MED / Anachronism):** Replaced pre-1905 `Brick Lane’s three faiths` (mosque opened 1976) with `Huguenot church and Jewish synagogue`, and replaced post-1905 US `Zangwill’s melting pot` (1908) with pre-1905 British details.
7. **`monarchy_religion_power` · `lesson_4` (`KS3-020`, MED / Chronology):** Fixed Scottish prayer book rebellion (`1637–38`, Parliament recalled 1640), `failed attempt to arrest the Five MPs in January 1642`, and pre-war timing.
8. **`second_british_empire` · `lesson_1` (`KS3-055`, MED / Anachronism):** Replaced 19th-century `Navigation Acts` (repealed 1849) with Royal Navy sea-lane protection for colonial sugar, tea, and cotton.
9. **`second_british_empire` · `lesson_3` (`KS3-057`, MED / Chronology):** Corrected Rani Lakshmibai timeline — Jhansi fell **April 1858**; fought on at Kalpi and Gwalior until her death in **June 1858**.
10. **`age_of_revolutions` · `l4_revolution_abroad_reform_home` (`KS3-054`, MED / Dates):** Fixed `1819 to 1848` → **`1792 to 1848`** (Wollstonecraft) and `Austrian and Prussian kings` → **`rulers`**.
11. **`early_modern_empires` · `l2_mughal_india_akbar_nur_jahan` (`KS3-047`, MED / Precision):** Clarified the Mughal Empire as a whole (across Dhaka, Surat, and wider cities) produced roughly a quarter of world output.
12. **`great_war_part2` · `lesson_4_home_front_dora` (`KS3-084`, MED / Dates):** Clarified sugar, meat, and butter rationed in early 1918, with **jam added in November 1918**.
13. **`interwar_ww2` · `l3_1940_survival_and_blitz` (`KS3-086`, MED / Chronology):** Distinguished **1940 Luftwaffe Enigma** breaks from **1941 Naval Enigma** protecting Atlantic convoys.

### Eyes-First False Positive Rejected (Rule §6.1)
- **`russia_china_revolutions` · `l5_cultural_revolution_youth` (`KS3-118`):** Moderator flagged `"white quotation booklets"` assuming Mao's vinyl-red *Little Red Book*. Direct `read_file` visual inspection of `public/images/russia_china_revolutions/rcr_l5_sunshine_poster.jpg` confirmed **every single marcher in that 1966 poster literally holds a white-covered quotation booklet** with red cover lettering. Kept accurately untouched!

---

## 4. Tier Parity Closeout (Completed 1 Jan 2027 — `£0.00` TTS)
- **All 23/23 (100%) KS3 units onboarded into `scripts/audit_model_calibration.cjs` and passing `--ks3 --strict` (`135/135` tasks, `0` fails, `0` warnings, `0` parentheses, `0` AI/expanded sheen):**
  - Authored 3-tier `model_tiers` (`Building` / `Developing` / `Top Model ★`) for all 15 previously plain-only tasks across **`pre_1066_britain`** (5, Y7), **`medieval_lives_and_wars`** (5, Y7), and **`ks3_local_history_detective`** (5, Y8).
  - Calibrated all 12 existing tasks across **`early_modern_empires`** (6, Y8) and **`russia_china_revolutions`** (6, Y9) into locked `ks3_stems` word/paragraph envelopes and stripped all parentheses.
  - Zero `narrative_blocks` modified (`£0.00` TTS). All 18 previously calibrated KS3 units (`108/108` tasks) remained 100% passing.
