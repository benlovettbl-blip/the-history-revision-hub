# KS4 Master Narrative Craft & Threshold Frame Dispatcher (`KS4-01` → `KS4-30`)

> **Zero-Memory Trigger:** Whenever the user says **`"next"`** (or **`"go"`**), immediately pick the next `⬜ PENDING` (or `🔄 BLURB PASS`) unit in the queue below, run the **6-Point Non-Destructive GCSE Polish Protocol** (including BEFORE/AFTER screenshots), verify every strict gate, mark it `✅ DONE`, and stop cleanly for the next `"next"`.

---

## Research-Backed "Threshold Frame" Standard (`THE HISTORICAL SETTING`)
Grounded in Zwaan & Radvansky (1998, Event-Indexing), Ausubel (1968) + Sweller's Redundancy Effect, Willingham (2009) & Riley (2000), Sundararajan & Adesope (2020, Seductive Details), and Counsell (*Sense of Period*):
- **Length & Rhythm:** Strictly **2 crisp sentences**, `28–44 words` (`~14–20 words/sentence`), **FK Reading Age `<= 15.5` (target `13.5–15.0`)**, zero AI clichés, never ending in `?`.
- **Sentence 1 — Anchor & Bridge:** Places the pupil in **time, place, and starting reality** (bridging smoothly from the prior lesson/era with a concrete *sense of period*) with **zero Stage 1 opening overlap**.
- **Sentence 2 — Unresolved Tension (Zero Spoilers):** Opens the **central conflict, dilemma, or paradox** of the lesson so pupils want to read Stages 1–5—**NEVER summarising or listing untaught Stage 2–5 events, terms, or outcomes**.

---

## Non-Destructive Safety Guarantees (Stage 1–5 Prose Locked)
1. **Stage 1–5 Narrative-Block Lock (`0` Blocks Altered):** All passing GCSE Stage 1–5 `narrative_blocks` are permanently locked (`0` blind rewrites to chase FK scores; `0` textbook PDF recompiles).
2. **Pre-Edit Backup:** Always back up `data/<unit>.json` to `temp_backups/` before editing.
3. **Mandatory Spec Word-Lock & Readability Gates:** `node scripts/audit_gcse_spec_word_lock.cjs <unit> --strict` and `node scripts/audit_readability.cjs <unit> --strict` MUST exit `0`.
4. **SHA-256 Delta-Only Studio Audio (`$0.00` on Unchanged Blocks):** `sync_all_prologues_and_sources_audio.mjs` hashes every prologue/source; untouched clips are never re-synthesized, and only changed MP3s delta-upload to Cloudflare R2 (`media.historystep.co.uk`).

---

## Blurb-Only Threshold Frame Protocol (Per Unit)
1. **Threshold Frame Prologues (`THE HISTORICAL SETTING`):** Rewrite any prologue that overlaps Stage 1, spoils/summarises Stages 2–5, or exceeds `FK 15.5` into a 2-sentence (`28–44w`, `FK <= 15.5`) **Threshold Frame** (Sentence 1: Anchor & Bridge; Sentence 2: Unresolved Tension, zero Stage 1 overlap & zero Stage 2–5 spoilers), keeping `0 narrative_blocks` altered.
2. **One-Shot Downstream Sync:**
   - `node scripts/cold_open_engine.cjs --apply <patch.json>`
   - `node scripts/sync_all_prologues_and_sources_audio.mjs <unit...>` + `npm run sync:audio:r2`
3. **Mandatory Before / After Visual Verification Screenshots:** Capture representative BEFORE & AFTER screenshots of `THE HISTORICAL SETTING` opener + Stage 1 and embed them in a visual preview artifact.

---

## Ordered 30-Unit Rollout Queue

### Wave 1 — Core Edexcel Taught Units (Priority 1–7)
| ID | Unit | Lessons | Pass Type | Baseline Telemetry (`ov` / `>115w` / `>28wS` / `gloss`) | Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **KS4-01** | `anglo_saxon_norman` | 12 | Threshold Frame + Surgical Prose ✅ | `Threshold Frame:12/12 ✅ (AvgFK:13.8, Max:15.1)` / `Stages FK:15.2 (0 viol)` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-02** | `weimar_nazi_germany` | 16 | Threshold Frame + Surgical Prose ✅ | `Threshold Frame:16/16 ✅ (AvgFK:14.2, Max:15.5)` / `Stages FK:14.5 (16/16 ✅)` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-03** | `edexcel_medicine` | 26 | Light-Touch (Prologues Only ✅) | `ov:0/26 ✅ (21 rewritten, 5 kept)` / `Stages FK:14.3 (26/26 ✅, 130/130 untouched)` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-04** | `gcse_cold_war` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:13.0, Max:14.4)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-05** | `eee` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:13.4, Max:14.8)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-06** | `american_west` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:12.9, Max:14.2)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-07** | `crime_punishment` | 20 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:20/20 ✅ (AvgFK:14.0, Max:15.4)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |

### Wave 2 — Remaining Edexcel GCSE Units (8–15)
| ID | Unit | Lessons | Pass Type | Baseline Telemetry (`ov` / `>115w` / `>28wS` / `gloss`) | Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **KS4-08** | `cme_new` | 13 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:13/13 ✅ (AvgFK:14.0, Max:15.5)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-09** | `warfare_british_society` | 22 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:22/22 ✅ (AvgFK:13.0, Max:15.1)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-10** | `migrants_britain` | 20 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:20/20 ✅ (AvgFK:13.1, Max:15.2)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-11** | `henry_viii_ministers` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:12.9, Max:14.2)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-12** | `richard_and_john` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:12.8, Max:14.8)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-13** | `russia_soviet_union` | 16 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:16/16 ✅ (AvgFK:12.9, Max:14.1)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-14** | `usa` | 16 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:16/16 ✅ (AvgFK:14.2, Max:15.5)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-15** | `maos_china` | 16 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:16/16 ✅ (AvgFK:12.9, Max:14.4)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |

### Wave 3 — AQA GCSE Units (16–26)
| ID | Unit | Lessons | Pass Type | Baseline Telemetry (`ov` / `>115w` / `>28wS` / `gloss`) | Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **KS4-16** | `aqa_conflict_interwar` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:13.2, Max:14.9)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-17** | `aqa_germany` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:12.9, Max:14.2)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-18** | `aqa_power_people` | 16 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:16/16 ✅ (AvgFK:13.2, Max:15.1)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-19** | `aqa_america_opportunity` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:13.7, Max:15.1)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-20** | `aqa_elizabethan_england` | 13 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:13/13 ✅ (AvgFK:13.7, Max:15.2)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-21** | `aqa_norman_england` | 13 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:13/13 ✅ (AvgFK:13.4, Max:14.3)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-22** | `aqa_conflict_ww1` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:13.3, Max:14.5)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-23** | `aqa_cold_war` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:13.3, Max:14.5)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-24** | `aqa_health_people` | 16 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:16/16 ✅ (AvgFK:13.9, Max:15.0)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-25** | `aqa_migration_empires` | 16 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:16/16 ✅ (AvgFK:12.8, Max:15.5)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-26** | `aqa_conflict_asia` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:12.7, Max:14.1)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |

### Wave 4 — OCR Ancient History GCSE Units (27–30)
| ID | Unit | Lessons | Pass Type | Baseline Telemetry (`ov` / `>115w` / `>28wS` / `gloss`) | Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **KS4-27** | `ocr_foundations_of_rome` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:13.7, Max:14.6)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-28** | `ocr_persian_empire` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:13.2, Max:14.3)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-29** | `ocr_cleopatra` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:13.0, Max:13.8)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |
| **KS4-30** | `ocr_alexander` | 12 | Threshold Frame (Prologues Only ✅) | `Threshold Frame:12/12 ✅ (AvgFK:12.7, Max:14.3)` / `Stage Prose:Locked ✅` / `Studio Audio+R2 ✅` | ✅ DONE |

---

## Global One-Time UI Micro-Polish (Optional, $0 TTS)
- [x] Rename `Studio Cold-Open · Historian` pill label → `Historian Intro` across lesson renderer (zero TTS / zero data rewrite).
