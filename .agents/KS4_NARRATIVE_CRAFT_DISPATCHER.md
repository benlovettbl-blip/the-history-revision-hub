# KS4 Master Narrative Craft & Threshold Frame Dispatcher (`KS4-01` → `KS4-30`)

> **Zero-Memory Trigger:** Whenever the user says **`"next"`** (or **`"go"`**), immediately pick the next `⬜ PENDING` (or `🔄 BLURB PASS`) unit in the queue below, run the **6-Point Non-Destructive GCSE Polish Protocol** (including BEFORE/AFTER screenshots), verify every strict gate, mark it `✅ DONE`, and stop cleanly for the next `"next"`.

---

## Research-Backed "Threshold Frame" Standard (`THE HISTORICAL SETTING`)
Grounded in Zwaan & Radvansky (1998, Event-Indexing), Ausubel (1968) + Sweller's Redundancy Effect, Willingham (2009) & Riley (2000), Sundararajan & Adesope (2020, Seductive Details), and Counsell (*Sense of Period*):
- **Length & Rhythm:** Strictly **2 crisp sentences**, `28–44 words` (`~14–20 words/sentence`), **FK Reading Age `<= 15.5` (target `13.5–15.0`)**, zero AI clichés, never ending in `?`.
- **Sentence 1 — Anchor & Bridge:** Places the pupil in **time, place, and starting reality** (bridging smoothly from the prior lesson/era with a concrete *sense of period*) with **zero Stage 1 opening overlap**.
- **Sentence 2 — Unresolved Tension (Zero Spoilers):** Opens the **central conflict, dilemma, or paradox** of the lesson so pupils want to read Stages 1–5—**NEVER summarising or listing untaught Stage 2–5 events, terms, or outcomes**.

---

## Non-Destructive Safety Guarantees (Why This Cannot Wreck Existing Prose)
1. **Touch-Only-Flagged Rule (Zero Blind Rewrites):** Never rewrite a `narrative_block` that already passes readability (`<= 115w`, `<= 28w/s`, `FK <= 15.5`, zero em-dash glosses, concrete scene-opening). On *Light-Touch* units (`edexcel_medicine`, `eee`, `gcse_cold_war`, `aqa_health_people`, `aqa_migration_empires`, `aqa_conflict_asia`), narrative blocks stay ~95–100% untouched.
2. **Pre-Edit Backup:** Always back up `data/<unit>.json` to `temp_backups/<unit>.pre_ks4_craft.json` before editing.
3. **Mandatory Spec Word-Lock Gate:** `node scripts/audit_gcse_spec_word_lock.cjs <unit> --strict` MUST pass with **`0` Narrative KT gaps** and **`0` Infographic KT gaps**—making it impossible to accidentally delete an exam-board term or date.
4. **Mandatory Answerability & Quiz Grounding Gates:** `node scripts/audit_narrative_question_answerability.cjs <unit> --strict` MUST pass (`0` errors), and Do Now / Quiz answers must remain 100% grounded in the pure Stage prose so `sync_unit.cjs <unit>` exits green.
5. **SHA-256 Delta-Only Studio Audio (`$0.00` on Unchanged Blocks):** `sync_all_prologues_and_sources_audio.mjs` and `sync_unit_studio_media.mjs` hash every block/prologue; untouched blocks are never re-synthesized, and only changed MP3s delta-upload to Cloudflare R2 (`media.historystep.co.uk`).

---

## 6-Point GCSE One-Pass Polish Protocol (Per Unit)
1. **Threshold Frame Prologues (`THE HISTORICAL SETTING`):** Rewrite any prologue that overlaps Stage 1, spoils/summarises Stages 2–5, or exceeds `FK 15.5` into a 2-sentence (`28–44w`, `FK <= 15.5`) **Threshold Frame** (Sentence 1: Anchor & Bridge; Sentence 2: Unresolved Tension, zero Stage 1 overlap & zero Stage 2–5 spoilers).
2. **Surgical Narrative Craft & Readability (Flagged Blocks Only):**
   - Trim blocks `> 115w`, split sentences `> 28w`, pull any lesson above `FK 15.5` / `ProseFK 15.0` into student-writable British English.
   - Remove mid-sentence `—dictionary gloss—` speed bumps, clunky meta-openers (*"Understanding X begins with..."*, *"Studying Y shows..."*), and raw `&` ampersands.
3. **Do Now & Quiz Narrative Grounding:** Fix any quiz/Do Now answers exceeding 15w or referencing facts missing from the pure Stage prose so `sync_unit.cjs <unit>` passes cleanly.
4. **One-Shot Downstream Sync:**
   - `node scripts/sync_all_prologues_and_sources_audio.mjs <unit>`
   - `node scripts/sync_stage_questions.cjs <unit>`
   - `node scripts/sync_unit_studio_media.mjs <unit>` (Visual Story Sheets + delta MP3s + acoustic timings + auto R2 upload)
   - Recompile the unit's **28-page Master Classroom Textbook** PDF *only* if `narrative_blocks` were modified (skip on prologue-only passes) + `npm run sync:pdfs:r2`.
5. **Quick Visual Sanity Check (Zero TTS Cost):** Flag/swap any obviously misdated antiquarian plate noticed during the pass (always `read_file` first + update `master_rights_database.json`).
6. **Mandatory Before / After Visual Verification Screenshots:** Before editing a unit, capture a crisp **BEFORE** screenshot of a representative lesson (`THE HISTORICAL SETTING` opener + Stage 1, plus any heavily tightened stage). After syncing, capture the matching **AFTER** screenshot of the exact same view and embed both directly in a visual preview artifact so the user can verify the prose, layout, and visual fidelity at a glance without opening a tab.

---

## Ordered 30-Unit Rollout Queue

### Wave 1 — Core Edexcel Taught Units (Priority 1–7)
| ID | Unit | Lessons | Pass Type | Baseline Telemetry (`ov` / `>115w` / `>28wS` / `gloss`) | Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **KS4-01** | `anglo_saxon_norman` | 12 | Threshold Frame + Surgical Prose ✅ | `Threshold Frame:12/12 ✅ (AvgFK:13.8, Max:15.1)` / `Stages FK:15.2 (0 viol)` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-02** | `weimar_nazi_germany` | 16 | Threshold Frame + Surgical Prose ✅ | `Threshold Frame:16/16 ✅ (AvgFK:14.2, Max:15.5)` / `Stages FK:14.5 (16/16 ✅)` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-03** | `edexcel_medicine` | 26 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:26/26 ✅ (AvgFK:13.8, Max:15.5)` / `Stages FK:14.3 (0 viol)` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-04** | `gcse_cold_war` | 12 | Light-Touch (Prologues) | `ov:10` / `>115w:0` / `>28wS:7` / `gloss:0` (FK 14.7 ✅) | ⬜ PENDING |
| **KS4-05** | `eee` | 12 | Light-Touch (Prologues) | `ov:10` / `>115w:0` / `>28wS:1` / `gloss:0` (FK 15.0 ✅) | ⬜ PENDING |
| **KS4-06** | `american_west` | 12 | Surgical Craft | `ov:12` / `>115w:35` / `>28wS:13` / `gloss:3` | ⬜ PENDING |
| **KS4-07** | `crime_punishment` | 20 | Surgical Craft | `ov:20` / `>115w:23` / `>28wS:8` / `gloss:10` | ⬜ PENDING |

### Wave 2 — Remaining Edexcel GCSE Units (8–15)
| ID | Unit | Lessons | Pass Type | Baseline Telemetry (`ov` / `>115w` / `>28wS` / `gloss`) | Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **KS4-08** | `cme_new` | 13 | Surgical Craft | `ov:7` / `>115w:27` / `>28wS:9` / `gloss:6` | ⬜ PENDING |
| **KS4-09** | `warfare_british_society` | 22 | Light-Touch + Sents | `ov:20` / `>115w:0` / `>28wS:11` / `gloss:4` | ⬜ PENDING |
| **KS4-10** | `migrants_britain` | 20 | Surgical Craft | `ov:17` / `>115w:24` / `>28wS:0` / `gloss:10` | ⬜ PENDING |
| **KS4-11** | `henry_viii_ministers` | 12 | Surgical Craft | `ov:11` / `>115w:19` / `>28wS:1` / `gloss:5` | ⬜ PENDING |
| **KS4-12** | `richard_and_john` | 12 | Surgical Craft | `ov:11` / `>115w:10` / `>28wS:6` / `gloss:4` | ⬜ PENDING |
| **KS4-13** | `russia_soviet_union` | 16 | Light-Touch + Gloss | `ov:13` / `>115w:1` / `>28wS:3` / `gloss:8` | ⬜ PENDING |
| **KS4-14** | `usa` | 16 | Surgical Craft | `ov:16` / `>115w:16` / `>28wS:5` / `gloss:8` | ⬜ PENDING |
| **KS4-15** | `maos_china` | 16 | Light-Touch + Sents | `ov:16` / `>115w:0` / `>28wS:14` / `gloss:1` | ⬜ PENDING |

### Wave 3 — AQA GCSE Units (16–26)
| ID | Unit | Lessons | Pass Type | Baseline Telemetry (`ov` / `>115w` / `>28wS` / `gloss`) | Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **KS4-16** | `aqa_conflict_interwar` | 12 | Surgical Craft | `ov:9` / `>115w:39` / `>28wS:13` / `gloss:4` | ⬜ PENDING |
| **KS4-17** | `aqa_germany` | 12 | Surgical Craft | `ov:9` / `>115w:29` / `>28wS:1` / `gloss:2` | ⬜ PENDING |
| **KS4-18** | `aqa_power_people` | 16 | Surgical Craft | `ov:14` / `>115w:19` / `>28wS:29` / `gloss:0` | ⬜ PENDING |
| **KS4-19** | `aqa_america_opportunity` | 12 | Surgical Craft | `ov:8` / `>115w:24` / `>28wS:8` / `gloss:6` | ⬜ PENDING |
| **KS4-20** | `aqa_elizabethan_england` | 13 | Surgical Craft | `ov:6` / `>115w:17` / `>28wS:6` / `gloss:9` | ⬜ PENDING |
| **KS4-21** | `aqa_norman_england` | 13 | Surgical Craft | `ov:11` / `>115w:9` / `>28wS:10` / `gloss:7` | ⬜ PENDING |
| **KS4-22** | `aqa_conflict_ww1` | 12 | Light-Touch + Gloss | `ov:9` / `>115w:2` / `>28wS:9` / `gloss:13` | ⬜ PENDING |
| **KS4-23** | `aqa_cold_war` | 12 | Surgical Craft | `ov:10` / `>115w:7` / `>28wS:5` / `gloss:6` | ⬜ PENDING |
| **KS4-24** | `aqa_health_people` | 16 | Light-Touch (Prologues) | `ov:15` / `>115w:0` / `>28wS:5` / `gloss:0` | ⬜ PENDING |
| **KS4-25** | `aqa_migration_empires` | 16 | Light-Touch (Prologues) | `ov:15` / `>115w:0` / `>28wS:5` / `gloss:0` | ⬜ PENDING |
| **KS4-26** | `aqa_conflict_asia` | 12 | Light-Touch (Prologues) | `ov:8` / `>115w:0` / `>28wS:3` / `gloss:0` | ⬜ PENDING |

### Wave 4 — OCR Ancient History GCSE Units (27–30)
| ID | Unit | Lessons | Pass Type | Baseline Telemetry (`ov` / `>115w` / `>28wS` / `gloss`) | Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **KS4-27** | `ocr_foundations_of_rome` | 12 | Surgical Craft | `ov:6` / `>115w:19` / `>28wS:0` / `gloss:6` | ⬜ PENDING |
| **KS4-28** | `ocr_persian_empire` | 12 | Surgical Craft | `ov:11` / `>115w:9` / `>28wS:8` / `gloss:9` | ⬜ PENDING |
| **KS4-29** | `ocr_cleopatra` | 12 | Light-Touch + Gloss | `ov:11` / `>115w:2` / `>28wS:2` / `gloss:7` | ⬜ PENDING |
| **KS4-30** | `ocr_alexander` | 12 | Light-Touch | `ov:10` / `>115w:4` / `>28wS:1` / `gloss:0` | ⬜ PENDING |

---

## Global One-Time UI Micro-Polish (Optional, $0 TTS)
- [ ] Rename `Studio Cold-Open · Historian` pill label → `Historian Intro` across lesson renderer (zero TTS / zero data rewrite).
