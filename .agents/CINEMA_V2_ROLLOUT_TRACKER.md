# Cinema Quick Story v2 — Master Rollout Tracker (43 Units / 417 Lessons)

> **Purpose:** Single source of truth for the app-wide v2 Cinema Quick Story rollout so every unit conversation stays coordinated, avoids merge collisions, and proactively prompts the user to keep the chain moving.
> **Canonical Standard:** `.agents/skills/cinema-quick-story-engine/SKILL.md`
> **Recommended Model per Unit Batch:** **Orchestrator (Gemini 4 Neon High)** (1 unit per fresh conversation; split 16–20 lesson units into two halves; pair two 5-lesson KS3 units if desired).

---

## Coordination & Anti-Stall Protocol (Mandatory for Every Unit Chat)
1. **Park Before Starting:** Every auto-created unit chat begins as a `PARKED BRIEF` and waits for the user's `"go"` before editing files or running TTS (prevents simultaneous writes to `scripts/master_rights_database.json` and `public/master_rights_register.html`).
2. **Safe Git Sync:** Before committing and pushing a finished unit, run `git pull --rebase origin main` (or `git fetch origin main`) and stage **only** your unit's files + rights register updates (never `.mp3` files—audio syncs automatically to Cloudflare R2).
3. **Update This Tracker:** When your unit is pushed to `main`, flip its status below from `🟡 QUEUED` → `✅ DONE`, record the commit hash and date, and update the progress counter.
4. **Keep the Momentum Going (Self-Perpetuating Relay):** In your final reply after pushing, **explicitly tell the user how many units/lessons remain** and **offer to spin up the next 1–2 parked conversations** from the top of the `⬜ PENDING` list below using the `conversations` skill (`CreateConversation` with `projectId: $ANTIGRAVITY_PROJECT_ID`, `tags: ["cinema-v2"]`). Every newly created parked brief MUST include this exact 4-step Coordination & Anti-Stall Protocol so the relay keeps recommending and queuing units automatically until all 43 units / 417 lessons are `✅ DONE`.

---

## Live Progress Summary
- **Completed (v2):** **6 / 43 units** (**102 / 417 lessons**)
- **Queued (Parked Chats Ready):** **3 units** (**36 lessons** — `eee`, `american_west`, `henry_viii_ministers`)
- **Pending:** **34 units** (**279 lessons**)

---

## Phase 1: Edexcel GCSE (11 Units / 171 Lessons)
- [x] `edexcel_medicine` — Medicine in Britain, c.1250–present (26 lessons) — **✅ DONE**
- [x] `crime_punishment` — Crime and Punishment in Britain, c.1000–present (20 lessons) — **✅ DONE**
- [x] `usa` — The USA, 1954–75: Conflict at Home and Abroad (16 lessons) — **✅ DONE**
- [x] `weimar_nazi_germany` — Weimar and Nazi Germany, 1918–39 (16 lessons) — **✅ DONE**
- [x] `gcse_cold_war` — Superpower Relations and the Cold War, 1941–91 (12 lessons) — **✅ DONE** (`d97816ded`)
- [ ] `eee` — Early Elizabethan England, 1558–88 (12 lessons, `1HI0/B4`) — **🟡 QUEUED** ([Open Chat](conversation://cf0ac8ef-069c-47d5-9fa0-7c0c2aeb045b))
- [x] `anglo_saxon_norman` — Anglo-Saxon and Norman England, c.1060–88 (12 lessons, `1HI0/B1`, v1 → v2) — **✅ DONE** (`53401d8f2`, 2026-12-05)
- [ ] `american_west` — The American West, c.1835–c.1895 (12 lessons, `1HI0/P3`) — **🟡 QUEUED** ([Open Chat](conversation://70fee709-e657-476f-b448-8eb9e5f50aea))
- [ ] `henry_viii_ministers` — Henry VIII and his Ministers, 1509–40 (12 lessons, `1HI0/B3`) — **🟡 QUEUED** ([Open Chat](conversation://80cf766d-28b7-46e8-9222-90c7d3411054))
- [ ] `cme_new` — Conflict in the Middle East, 1945–95 (13 lessons) — **⬜ PENDING** *(Next up)*
- [ ] `migrants_britain` — Migrants in Britain, c.800–present (20 lessons — split into 2 × 10-lesson batches) — **⬜ PENDING** *(Next up)*

---

## Phase 2: AQA GCSE (4 Units / 53 Lessons)
- [ ] `aqa_conflict_interwar` — Conflict and Tension: Inter-War Years, 1918–39 (12 lessons, v1 → v2) — **⬜ PENDING**
- [ ] `aqa_germany` — Germany, 1890–1945: Democracy and Dictatorship (12 lessons) — **⬜ PENDING**
- [ ] `aqa_elizabethan_england` — Elizabethan England, c.1568–1603 (13 lessons) — **⬜ PENDING**
- [ ] `aqa_health_people` — Britain: Health and the People, c.1000–present (16 lessons — split into 2 × 8-lesson batches) — **⬜ PENDING**

---

## Phase 3: OCR GCSE Ancient History (4 Units / 48 Lessons)
- [ ] `ocr_alexander` — Alexander the Great, 356–323 BC (12 lessons) — **⬜ PENDING**
- [ ] `ocr_cleopatra` — Cleopatra: Rome and Egypt, 69–30 BC (12 lessons) — **⬜ PENDING**
- [ ] `ocr_foundations_of_rome` — Foundations of Rome, 753–440 BC (12 lessons) — **⬜ PENDING**
- [ ] `ocr_persian_empire` — The Persian Empire, 559–465 BC (12 lessons) — **⬜ PENDING**

---

## Phase 4: Key Stage 3 (12 Units / 68 Lessons — pair 2 small units per batch)
- [ ] `first_british_empire` (7 lessons) — **⬜ PENDING**
- [ ] `second_british_empire` (5 lessons) — **⬜ PENDING**
- [ ] `medieval_england` (5 lessons) — **⬜ PENDING**
- [ ] `monarchy_religion_power` (5 lessons) — **⬜ PENDING**
- [ ] `industrialisation_and_empire` (5 lessons) — **⬜ PENDING**
- [ ] `water_and_sanitation` (6 lessons) — **⬜ PENDING**
- [ ] `great_war` (6 lessons) — **⬜ PENDING**
- [ ] `great_war_part2` (5 lessons) — **⬜ PENDING**
- [ ] `the_shoah` (7 lessons — solemn documentary tone; zero sensationalism) — **⬜ PENDING**
- [ ] `cold_war` (7 lessons) — **⬜ PENDING**
- [ ] `post_war_britain` (5 lessons) — **⬜ PENDING**
- [ ] `australia` (5 lessons) — **⬜ PENDING**

---

## Phase 5: Key Stage 2 (12 Units / 77 Lessons — Age-Calibrated Primary Tier)
- [ ] `ks2_stone_to_iron_age` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_ancient_egypt` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_ancient_greece` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_romans` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_anglo_saxons_vikings` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_early_islamic_baghdad` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_maya_civilisation` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_kingdom_of_benin` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_crime_and_punishment` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_victorian_britain` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_ww2` (11 lessons) — **⬜ PENDING**
- [ ] `ks2_local_history_detective` (6 lessons) — **⬜ PENDING**
