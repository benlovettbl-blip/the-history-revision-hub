# Cinema Quick Story v2/v3 — Master Rollout Tracker (43 Units / 417 Lessons)

> **Purpose:** Single source of truth for the app-wide v2/v3 Cinema Quick Story rollout so every unit conversation stays coordinated, avoids merge collisions, and proactively prompts the user to keep the chain moving.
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
- **Audio Compiled (Cinema JSON + Studio TTS):** **58 / 58 units**
- **Web App Manifest Wired (`cinemaMode: true`, v3 Player + Non-Source Exam Stem Matcher):** **58 / 58 units** (**0 Source/Interpretation/Passage stem leaks** across all `431` GCSE sheets)
- **v3 Spoken-Clarity + Rotating Cast A/B Rollout (GCSE):** **30 / 30 done** (`weimar_nazi_germany`, `eee`, `gcse_cold_war`, `american_west`, `anglo_saxon_norman`, `henry_viii_ministers`, `richard_and_john`, `cme_new`, `usa`, `russia_soviet_union`, `crime_punishment`, `migrants_britain`, `warfare_british_society`, `edexcel_medicine`, `maos_china`, `aqa_germany`, `aqa_conflict_interwar`, `aqa_cold_war`, `aqa_america_opportunity`, `aqa_conflict_asia`, `aqa_elizabethan_england`, `aqa_norman_england`, `aqa_health_people`, `aqa_migration_empires`, `aqa_conflict_ww1`, `aqa_power_people`, `ocr_alexander`, `ocr_cleopatra`, `ocr_foundations_of_rome`, `ocr_persian_empire`, **431 lessons — 100% GCSE COMPLETE**) | **0 pending**
- **v3 Spoken-Clarity + Rotating Cast A/B Rollout (KS3 Phase 4A, 4 Built Cinema Units):** **4 / 4 done** (`medieval_world_connected`, `age_of_revolutions`, `interwar_ww2`, `us_civil_rights`, 26 lessons) | **0 pending**
- **v3 Spoken-Clarity + Rotating Cast A/B Rollout (KS3 Phase 4B, 12 New Builds):** **12 / 12 done** (`first_british_empire`, `second_british_empire`, `medieval_england`, `monarchy_religion_power`, `industrialisation_and_empire`, `water_and_sanitation`, `great_war`, `great_war_part2`, `the_shoah`, `cold_war`, `post_war_britain`, `australia`, 70 lessons — **16 / 16 KS3 COMPLETE**) | **0 pending**
- **v3 Spoken-Clarity Rollout (KS2 Phase 5, Age-Calibrated Primary Tier):** **6 / 12 done** (`ks2_stone_to_iron_age`, `ks2_ancient_egypt`, `ks2_ancient_greece`, `ks2_romans`, `ks2_anglo_saxons_vikings`, `ks2_early_islamic_baghdad`, 36 lessons) | **6 pending**
- **Dispatcher Chat (Pinned):** [HistoryStep Cinema v3 - GCSE Dispatcher & Weimar Pilot](conversation://3a366f4e-b77d-43af-965c-d2ef168577db)

---

## Wave 1: Edexcel GCSE Cinema v3 Rollout (15 Units / 237 Lessons — 100% Complete)
- [x] `weimar_nazi_germany` — Weimar and Nazi Germany, 1918–39 (16 lessons) — **✅ v3 PILOT DONE** (Spoken-Clarity `13.3w/s` + Rotating Cast A/B + Playlist Host Audio + Exam Transfer Card, 2026-12-15)
- [x] `eee` — Early Elizabethan England, 1558–88 (12 lessons, `1HI0/B4`) — **✅ v3 DONE** (Spoken-Clarity `13.0w/s` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://d6b2ce1d-1371-4a91-9863-996cde6e9d17)
- [x] `gcse_cold_war` — Superpower Relations and the Cold War, 1941–91 (12 lessons) — **✅ v3 DONE** (Spoken-Clarity `12.8w/s` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://4f24deea-c167-494a-85ba-39c0053d3a25)
- [x] `american_west` — The American West, c.1835–c.1895 (12 lessons, `1HI0/P3`) — **✅ v3 DONE** (Spoken-Clarity `12.3w/s`, RA `12.8` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://1b1571f9-afec-4b51-8f5c-a3d8f8b8c718)
- [x] `anglo_saxon_norman` — Anglo-Saxon and Norman England, c.1060–88 (12 lessons, `1HI0/B1`) — **✅ v3 DONE** (Spoken-Clarity `12.6w/s`, RA `12.5` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://a75f61ff-b659-4b8d-b45d-a226fafe4cbc)
- [x] `henry_viii_ministers` — Henry VIII and his Ministers, 1509–40 (12 lessons, `1HI0/B3`) — **✅ v3 DONE** (Spoken-Clarity `11.6w/s`, RA `13.2` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://a3e00f9b-210c-4d19-b7d1-762f72d0c1a4)
- [x] `richard_and_john` — King Richard I and King John, 1189–1216 (12 lessons, `1HI0/B2`) — **✅ v3 DONE** (Spoken-Clarity `12.2w/s`, RA `12.9` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://9dc19a78-721d-4b38-a8c3-186661411217)
- [x] `cme_new` — Conflict in the Middle East, 1945–95 (13 lessons, `1HI0/P5`) — **✅ v3 DONE** (Spoken-Clarity `12.1w/s`, RA `13.4` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://3bcc53ed-bf72-4bed-b00f-bbc211b97585)
- [x] `usa` — The USA, 1954–75: Conflict at Home and Abroad (16 lessons, `1HI0/33`) — **✅ v3 DONE** (Spoken-Clarity `11.8w/s`, `maxSent` `20`, RA `12.3` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://e348fcb3-2174-406f-a517-9df56d4ac2f9)
- [x] `russia_soviet_union` — Russia and the Soviet Union, 1917–41 (16 lessons, `1HI0/30`) — **✅ v3 DONE** (Spoken-Clarity `11.2w/s`, `maxSent` `22`, RA `13.6` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://0dda1c66-c9d1-414b-9669-f510cdfa9096)
- [x] `crime_punishment` — Crime and Punishment in Britain, c.1000–present (20 lessons — split 2 × 10) — **✅ v3 DONE** (Spoken-Clarity `12.5w/s`, `maxSent` `23`, RA `14.0` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://f652f210-f749-4cb4-9dd3-689f6a01bfe9)
- [x] `migrants_britain` — Migrants in Britain, c.800–present (20 lessons — split 2 × 10) — **✅ v3 DONE** (Spoken-Clarity `11.9w/s`, `maxSent` `22`, RA `12.6` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://90e188ba-e750-409d-9296-462d852b6a03)
- [x] `warfare_british_society` — Warfare and British Society, c.1250–present (22 lessons, `1HI0/12`) — **✅ v3 DONE** (Spoken-Clarity `11.7w/s`, `maxSent` `17`, RA `12.6` + Rotating Cast A/B + 0 strict-visuals violations, 2026-12-15) — [Open Chat](conversation://49fbbcf4-dd0b-4bb5-9a04-ced3edae5f3e)
- [x] `edexcel_medicine` — Medicine in Britain, c.1250–present (26 lessons / 260 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `11.3`, maxSent `22`, RA `13.0`, Rotating Cast A/B, 0 strict-visuals violations · [Open Chat](conversation://b5a6b00a-9f3b-48bb-bde4-00067863c23b)
- [x] `maos_china` — Mao's China, c.1945–76 (16 lessons / 160 beats, `1HI0/32`) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `11.2`, maxSent `24`, RA `13.6`, Rotating Cast A/B (KT1 & KT3 Cast A, KT2 & KT4 Cast B), 0 strict-visuals violations · [Open Chat](conversation://cedd1a9b-57e6-442b-9091-99a44a05552b)

---

## Wave 2: AQA GCSE Cinema v3 Rollout (11 Built / 146 Lessons — 100% Complete)
- [x] `aqa_germany` — Germany, 1890–1945: Democracy and Dictatorship (12 lessons / 120 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `11.1`, maxSent `23`, RA `13.5`, Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 Cast B), 0 strict-visuals violations · [Open Chat](conversation://f5e7f6de-cf33-4db5-b144-96035ad33306)
- [x] `aqa_conflict_interwar` — Conflict and Tension: Inter-War Years, 1918–39 (12 lessons / 120 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `11.6`, maxSent `24`, RA `13.8`, Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 Cast B), 0 strict-visuals violations · [Open Chat](conversation://9fbf98b4-6f81-414f-94f0-b71fae12fd9a)
- [x] `aqa_cold_war` — Conflict and Tension Between East and West, 1945–72 (12 lessons / 120 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `11.9`, maxSent `21`, RA `13.7`, Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 Cast B), 0 strict-visuals violations · [Open Chat](conversation://d81bd9e0-b064-4ca2-ab2d-8a167048ed7e)
- [x] `aqa_america_opportunity` — America, 1920–73: Opportunity and Inequality (12 lessons / 120 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `11.7`, maxSent `23`, RA `11.5`, Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 Cast B), 0 strict-visuals violations · [Open Chat](conversation://412734bf-41be-47b5-9938-d41be7a86e22)
- [x] `aqa_conflict_asia` — Conflict and Tension in Asia, 1950–75 (12 lessons / 120 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `12.0`, maxSent `24`, RA `12.9`, Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 Cast B), 0 strict-visuals violations · [Open Chat](conversation://86fe0765-b79d-4cd6-a974-0dc1465997f4)
- [x] `aqa_elizabethan_england` — Elizabethan England, c.1568–1603 (13 lessons / 130 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `11.3`, maxSent `22`, RA `12.1`, Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 & 4 Historic Env Cast B), 0 strict-visuals violations · [Open Chat](conversation://cc33687b-6ec8-4a67-8e5e-3ebc1799879e)
- [x] `aqa_norman_england` — Norman England, c.1066–c.1100 (13 lessons / 130 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `11.8`, maxSent `22`, RA `13`, Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 & 4 Historic Env Cast B), 0 strict-visuals violations · [Open Chat](conversation://9554ba92-3ad3-429a-95a7-51cc890abf07)
- [x] `aqa_health_people` — Britain: Health and the People, c.1000–present (16 lessons / 160 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `10.9`, maxSent `22`, RA `11.7` (maxLessonRA `13`), Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 & 4 Cast B), 0 strict-visuals violations · [Open Chat](conversation://897d7370-2ba3-4793-82a7-c942fda571c9)
- [x] `aqa_migration_empires` — Britain: Migration, Empires and the People, c.790–present (16 lessons / 160 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `12.5`, maxSent `24`, RA `12.9` (maxLessonRA `13.8`), Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 & 4 Cast B), 0 strict-visuals violations · [Open Chat](conversation://b1aa03b2-ac33-40f3-9f39-dfed8229cc20)
- [x] `aqa_power_people` — Britain: Power and the People, c.1170–present (16 lessons / 160 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `10.8`, maxSent `22`, RA `12.6`, Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 & 4 Cast B), 0 strict-visuals violations · [Open Chat](conversation://a22b7ce1-3d3e-4dba-b148-d8e287b1ff26)
- [x] `aqa_conflict_ww1` — Conflict and Tension: First World War, 1894–1918 (12 lessons / 120 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `12.0`, maxSent `24`, RA `13.5` (maxLessonRA `14.4`), Rotating Cast A/B (Part 1 & 3 Cast A, Part 2 Cast B), 0 strict-visuals violations · [Open Chat](conversation://0cb2957d-87c7-43ac-98a4-e704cb5df888)

---

## Wave 3: OCR Ancient History GCSE (4 Units / 48 Lessons — 100% Complete)
- [x] `ocr_alexander` — Alexander the Great, 356–323 BC (12 lessons) — **✅ v3 DONE (2026-12-16)** · avgWps `11.1`, maxSent `23`, RA `12.7` (maxLessonRA `14.4`), Rotating Cast A/B (KT1 & KT3 Cast A, KT2 & KT4 Cast B), 0 strict-visuals violations · [Open Chat](conversation://6ed9e725-d82c-4ded-b592-8c5f552b3dcc)
- [x] `ocr_cleopatra` — Cleopatra: Rome and Egypt, 69–30 BC (12 lessons) — **✅ v3 DONE (2026-12-16)** · avgWps `11.1`, maxSent `22`, RA `13.5` (maxLessonRA `14.4`), Rotating Cast A/B (KT1 & KT3 Cast A, KT2 & KT4 Cast B), 0 strict-visuals violations · [Open Chat](conversation://ae27eb7e-bd58-4790-8f53-02b4f4acf8d3)
- [x] `ocr_foundations_of_rome` — Foundations of Rome, 753–440 BC (12 lessons / 120 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `10.9`, maxSent `21`, RA `12.5` (maxLessonRA `13.1`), Rotating Cast A/B (KT1 & KT3 Cast A, KT2 & KT4 Cast B), 0 strict-visuals violations · [Open Chat](conversation://179dfcc6-cc48-41c2-beee-eed30669ecb3)
- [x] `ocr_persian_empire` — The Persian Empire, 559–465 BC (12 lessons / 120 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `11.4`, maxSent `23`, RA `12.7` (maxLessonRA `14.0`), Rotating Cast A/B (KT1 & KT3 Cast A, KT2 & KT4 Cast B), 0 strict-visuals violations · [Open Chat](conversation://e14fbd5b-4560-4161-9980-9100f512233b)

---

## Phase 4: Key Stage 3

### Phase 4A: Built Key Stage 3 Cinema v3 Rollout (4 Units / 26 Lessons)
- [x] `medieval_world_connected` — The Medieval World Connected, c.750–1500 (6 lessons / 60 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `11.1`, maxSent `21`, RA `12.6` (maxLessonRA `13.0`), Rotating Cast A/B (Part 1 `l01–l03` Cast A, Part 2 `l04–l06` Cast B), 0 strict-visuals violations · [Open Chat](conversation://46c1692e-f05a-4675-b46f-6b5278470075)
- [x] `age_of_revolutions` — Age of Revolutions & Votes for Women, 1789–1928 (7 lessons / 70 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `10.8`, maxSent `22`, RA `12.4` (maxLessonRA `12.9`), Rotating Cast A/B (Part 1 `l01–l04` Cast A, Part 2 `l05–l07` Cast B), 0 strict-visuals violations · [Open Chat](conversation://02b3a617-8a24-43c5-ab44-b5904631c129)
- [x] `interwar_ww2` — Inter-War Europe & The Second World War, 1919–45 (6 lessons / 60 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `10.2`, maxSent `21`, RA `13.0` (maxLessonRA `13.7`), Rotating Cast A/B (Part 1 `l01–l03` Cast A, Part 2 `l04–l06` Cast B), 0 strict-visuals violations · [Open Chat](conversation://960bdf3e-e344-48f5-902d-3c6eb377af5e)
- [x] `us_civil_rights` — US Civil Rights & Global Protest, 1954–70 (7 lessons / 70 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `10.9`, maxSent `20`, RA `12.4` (maxLessonRA `12.8`), Rotating Cast A/B (Part 1 `l01–l04` Cast A, Part 2 `l05–l07` Cast B), 0 strict-visuals violations + 5-bridge schema wired · [Open Chat](conversation://2543da49-f98f-4f60-89be-e6c3ccbe30c0)

### Phase 4B: Unbuilt Key Stage 3 Units (12 Units / 70 Lessons — 12 / 12 Complete — 16 / 16 KS3 COMPLETE)
- [x] `first_british_empire` — The First British Empire, 1600–1838 (7 lessons / 70 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `10.7`, maxSent `22`, RA `11.5` (`maxLessonRA 12.1`), Rotating Cast A/B (`l01–l04` Cast A, `l05–l07` Cast B), 0 strict-visuals violations · [Open Chat](conversation://6268603f-57bd-4e90-ab71-6cb2f2d35b8b)
- [x] `second_british_empire` — The Second British Empire & Decolonisation, 1783–1965 (6 lessons / 60 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `11.0`, maxSent `22`, RA `12.0` (`maxLessonRA 13.3`), Rotating Cast A/B (`l01–l03` Cast A, `l04–l06` Cast B), 0 strict-visuals violations · [Open Chat](conversation://d0b194e8-d2b7-4661-931e-36784b53f15a)
- [x] `medieval_england` — Medieval England: 1066–1485 (5 lessons / 50 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `10.7`, maxSent `21`, RA `12.0` (`maxLessonRA 13.1`), Rotating Cast A/B (`l01–l03` Cast A, `l04–l05` Cast B), 0 strict-visuals violations · [Open Chat](conversation://59781240-a764-4ab2-af81-9c5927900f6a)
- [x] `monarchy_religion_power` — Crown, Church, or Parliament (1517–1689) (5 lessons / 50 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `11.0`, maxSent `21`, RA `12.8` (`maxLessonRA 13.8`), Rotating Cast A/B (`l01–l03` Cast A, `l04–l05` Cast B), 0 strict-visuals violations · [Open Chat](conversation://f5310992-bced-4e07-874c-cb978e4c18b2)
- [x] `industrialisation_and_empire` — The Industrial Revolution (1750–1872) (5 lessons / 50 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `11.2`, maxSent `22`, RA `12.9` (`maxLessonRA 13.4`), Rotating Cast A/B (`l01–l03` Cast A, `l04–l05` Cast B), 0 strict-visuals violations · [Open Chat](conversation://23d81321-3d8a-4ee7-9bff-7913dfc1af01)
- [x] `water_and_sanitation` — Water and Sanitation Through Time (6 lessons / 60 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `11.0`, maxSent `21`, RA `12.3` (`maxLessonRA 12.8`), Rotating Cast A/B (`l01–l03` Cast A, `l04–l06` Cast B), 0 strict-visuals violations · [Open Chat](conversation://2c2fa72d-0f30-4f63-9b74-ded2d18a96ca)
- [x] `great_war` — Causes of the Great War (6 lessons / 60 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `10.7`, maxSent `23`, RA `12.4` (`maxLessonRA 13.3`), Rotating Cast A/B (`l01–l03` Cast A, `l04–l06` Cast B), 0 strict-visuals violations · [Open Chat](conversation://c08ca2ec-dd32-4eae-ade9-a4b2a63974c6)
- [x] `great_war_part2` — The Great War — Apocalypse & Aftermath (1914–1919) (5 lessons / 50 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `10.2`, maxSent `22`, RA `12.2` (`maxLessonRA 12.9`), Rotating Cast A/B (`l01–l03` Cast A, `l04–l05` Cast B), 0 strict-visuals violations · [Open Chat](conversation://b6b9dea6-5fd1-4fad-b2ba-c7fe8ebb5319)
- [x] `the_shoah` — The Shoah (7 lessons / 70 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `9.8`, maxSent `20`, RA `12.5` (`maxLessonRA 13.3`), Rotating Cast A/B (`l01–l04` Cast A, `l05–l07` Cast B), 0 strict-visuals violations · [Open Chat](conversation://c6e411a5-b69a-4dc7-853d-9e162e119643)
- [x] `cold_war` — The Cold War & Global Flashpoints (1945–1991) (7 lessons / 70 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `10.2`, maxSent `24`, RA `11.3` (`maxLessonRA 11.5`), Rotating Cast A/B (`l01–l04` Cast A, `l05–l07` Cast B), 0 strict-visuals violations · [Open Chat](conversation://ef619b17-de87-49db-a6db-f20a2d96f695)
- [x] `post_war_britain` — Rights, Protest, and Post-War Britain (1900–Present) (6 lessons / 60 beats) — **✅ v3 DONE (2026-12-16)** · avgWps `10.2`, maxSent `19`, RA `13.0` (`maxLessonRA 13.1`), Rotating Cast A/B (`l01–l03` Cast A, `l04–l06` Cast B), 0 strict-visuals violations · [Open Chat](conversation://41557916-b388-4e65-85fe-84fbcaef98cb)
- [x] `australia` — The History of Australia: First Nations, Colonisation & Resistance (1770–1901) (5 lessons / 50 beats) — **✅ v3 DONE (2026-12-16)** · authored from scratch · avgWps `10.5`, maxSent `22`, RA `12.7` (`maxLessonRA 13.0`), Rotating Cast A/B (`l01–l03` Cast A, `l04–l05` Cast B), 0 strict-visuals violations · [Open Chat](conversation://373e776c-5163-4fa1-af64-10b1720ebd1b)

---

## Phase 5: Key Stage 2 (12 Units / 77 Lessons — 6 / 12 Complete — Age-Calibrated Primary Tier)
- [x] `ks2_stone_to_iron_age` — **✅ v3 DONE** (6 lessons / 36 beats, Lower KS2 Y3-4, 2026-12-16 · avgWps `11.1`, maxSent `16`, RA `10.4`, `ks2_storyteller_*`, 0 strict-visuals violations) · [Open Chat](conversation://1822122d-2388-463d-9124-157bfc15c840)
- [x] `ks2_ancient_egypt` — **✅ v3 DONE** (6 lessons / 36 beats, Lower KS2 Y3-4, 2026-12-16 · avgWps `10.5`, maxSent `15`, RA `11.2`, `ks2_storyteller_*`, 0 strict-visuals violations) · [Open Chat](conversation://fbd6a0fd-0493-406d-8fb0-b16b8a3df602)
- [x] `ks2_ancient_greece` — **✅ v3 DONE** (6 lessons / 36 beats, Upper KS2 Y4-6, 2026-12-16 · avgWps `10.6`, maxSent `15`, RA `11.6`, `ks2_storyteller_*`, 0 strict-visuals violations) · [Open Chat](conversation://0bf81e53-53cb-4164-a3df-99b4f8fadfb9)
- [x] `ks2_romans` — **✅ v3 DONE** (6 lessons / 36 beats, Lower KS2 Y3-4, 2026-12-16 · avgWps `10.7`, maxSent `15`, RA `10.7`, `ks2_storyteller_*`, 0 strict-visuals violations) · [Open Chat](conversation://d2541b12-4e99-45c5-afac-5a5694519f89)
- [x] `ks2_anglo_saxons_vikings` — **✅ v3 DONE** (6 lessons / 36 beats, Upper KS2 Y4-6, 2026-12-16 · avgWps `11.3`, maxSent `19`, RA `11.5`, `ks2_storyteller_*`, 0 strict-visuals violations) · [Open Chat](conversation://9cb830ee-3e65-4e20-b41d-2ca5354bf6d5)
- [x] `ks2_early_islamic_baghdad` — **✅ v3 DONE** (6 lessons / 36 beats, Upper KS2 Y4-6, 2026-12-16 · avgWps `11.1`, maxSent `17`, RA `10.9`, `ks2_storyteller_*`, 0 strict-visuals violations) · [Open Chat](conversation://ede9b777-4a2c-4e4f-9d48-574c1ef499b6)
- [ ] `ks2_maya_civilisation` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_kingdom_of_benin` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_crime_and_punishment` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_victorian_britain` (6 lessons) — **⬜ PENDING**
- [ ] `ks2_ww2` (11 lessons) — **⬜ PENDING**
- [ ] `ks2_local_history_detective` (6 lessons) — **⬜ PENDING**
