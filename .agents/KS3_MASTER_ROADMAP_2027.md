# HistoryStep — Key Stage 3 Master Evergreen Roadmap (2026–2028)

> **Created:** 26 December 2026 · **Status:** Master Source of Truth (`0` Active Classroom Freezes)  
> **Desktop Copy:** `C:\Users\fives\Desktop\HISTORYSTEP_KS3_MASTER_ROADMAP_2027.md`  
> **Workspace Mirror:** `c:\Projects\historystep\.agents\KS3_MASTER_ROADMAP_2027.md`  
> **Google Drive Mirror:** `G:\My Drive\Antigravity Projects\Deep Research\HISTORYSTEP_KS3_MASTER_ROADMAP_2027.md`  
> **Archived Current-Class PDFs (All 9 Files):** `C:\Users\fives\Desktop\KS3_Current_Class_Backups_Dec2026\` **and** `G:\My Drive\Frozen Units\`

---

## 1. Honest Diagnosis: Why KS3 Felt Messy (And How We Fix the Engine First)

Before touching any unit prose or building a single new lesson, our full 96-lesson forensic audit uncovered **exact structural drift** that explains why KS3 has felt inconsistent—and why fixing the workflow engine first makes everything downstream effortless:

| What's Already World-Class (`16/16` Live Units!) | What's Currently Messy / Drifted | Step-0 Fix (Before Building Anything) |
| :--- | :--- | :--- |
| **`16/16`** Full-Colour Textbooks, Pupil Workbooks, Mark Schemes, Retrieval Companions, **Literary Companions (JSON + Audio + PDF)**, **Guided Source Tours**, **Unexpected Museum V2 (Exhibits + Audio)**, and **Cinema Quick Stories**. | **Conflicting Quality Gate:** `scripts/audit_ks3_writing_engine.cjs` & `ks3-publishing-engine/SKILL.md` still enforce legacy **`PEEL`** (`50/96` lessons) and allow `two_features` / GCSE-style stems (`80/96`), contradicting our own Core KS3 v2 Deep Research and Ofsted 2023. | **Step 0:** Upgrade `audit_ks3_writing_engine.cjs` + `ks3-publishing-engine/SKILL.md` ONCE to enforce the **Evergreen KS3 v3 Standard** (zero `PEEL`, zero `two_features`, 1 focused writing task/lesson, 3-Way Alignment Lock, Partner Talk/Oracy cue). |
| **`12/12`** Core KS3 v2 units already rotate across **4–6 distinct second-order skills** on Right-Page Thinking Labs (`19%` Causation, `19%` Interpretations, `17%` Evidence, `17%` Comparison, `14%` Significance, `11%` Change, `3%` Consequence). | **Split-Brain Lessons (`~32` genuine Lab↔Task mismatches):** Pupils do a Historian Audit, Source Halo, or Living Graph on the Thinking Lab, then `lesson.tasks` reverts to generic `Explain why...` (`40%`) or `How far do you agree?` (`29%`) — leaving **0** written Significance or Interpretations essays. | **Stage 1A (`$0` TTS):** Realign mismatched unvoiced `lesson.tasks` (plus model answers) to match each lesson's existing Thinking Lab skill, strip all `PEEL`/`two_features`, and add explicit `Year 7` / `Year 8` / `Year 9` tags across all 13 active units. |
| **3 Newly Unlocked Cornerstone Units** (`medieval_england`, `monarchy_religion_power`, `great_war_part2`) safely archived on Desktop + Google Drive `Frozen Units`. | Stuck on legacy templates (`0` Core v2 Thinking Labs, `2` tasks/lesson, `3/5` `concept_widget`s on 2 units), and `monarchy_religion_power` crams 172 years (`1517–1689`) into 5 lessons while `medieval_england` stops at `1381`. | **Stage 1B:** Upgrade `medieval_england` (`1066–1381`) & `great_war_part2` to full Core v2 parity, and refocus `monarchy_religion_power` into **The Tudors (`1485–1603`)** so it hands off cleanly to `stuarts_civil_war` (`1603–1689`). |

---

## 2. Do We Need Any More Deep Research?

**No — stop researching macro strategy and move to execution.** HistoryStep already has **9 completed Deep Research reports** covering every pedagogical, accessibility, policy, and commercial angle of KS3:
1. `deep_research_ks3_thinking_labs_and_workbook_pedagogy.md` *(Caviglioli, Counsell, Foster/Gadd, Ofsted 2023, BDA 2023)*
2. `deep_research_ks3_narrative_craft.md` *(Counsell storytelling, cadence, readability)*
3. `deep_research_literary_companion_anthology_design.md` *(3-Voice Home Read-Aloud Diet)*
4. `deep_research_museum_v2_object_pedagogy.md` *(Unexpected Museum 6-Exhibit Audio Close-Looks)*
5. `deep_research_quick_stories_revision_pedagogy.md` *(10-beat Cinema Quick Stories)*
6. `deep_research_shoah_workbook_pedagogy.md` *(HET / UCL CfHE / IHRA solemn standard)*
7. `deep_research_ks3_curriculum_gaps_and_international_strategy.md` *(England NC, HA, Oak, International & Amazon market)*
8. `ks3_disciplinary_uniformity_audit.md` *(All 16 units / 96 lessons forensic matrix + Nov 2026 DfE forecast)*
9. `deep_research_2027_commercial_launch_playbook.md` *(Schools/MAT/Home-Ed B2B & Amazon GTM)*

**Only two lightweight checks remain:**
- **Inside each new unit's Step-0:** Standard scholarly/primary-source verification (`curriculum_facts_manifest.json`) + Eyes-First commercial-rights image clearance.
- **One 30-minute policy check in Summer 2027:** Verify the final confirmed DfE statutory wording before clicking Publish on the Amazon KS3 ISBNs.

---

## 3. Evergreen KS3 Workflow & DfE 2026–2028 Forecast Alignment

### A. Single Canonical KS3 Unit Workflow (Identical Across All 23 Units — Zero Skew!)
Every existing unit (after Stage 1) and every new unit (Stage 2) follows **one uniform 5-point disciplinary + 4-wave build pipeline** (`new-unit-master-engine/SKILL.md`):
1. **Natural Per-Unit Skill Rotation (Zero Compensatory Skew):** Every `5–7` lesson unit spans **4–6 distinct second-order skills** driven by the history itself (`1–2` Causation/Consequence, `1` Evidence/Artefacts/Oral History, `1` Interpretations, `1` Change & Continuity *or* Similarity & Difference, `1` Significance). Never overload new units to compensate for older ones.
2. **3-Way Lesson Alignment Lock:** `Headline Enquiry Question` ↔ `Right-Page Thinking Lab` ↔ `Extended Writing Task (lesson.tasks)` target the **exact same** second-order skill.
3. **Zero `PEEL` & Zero GCSE Backwash:** 1 focused extended writing task per lesson using authentic disciplinary prose guidance (*Claim → Selected Evidence → Analytical Link / Weighing*) + 1-line **Partner Talk / Oracy** rehearsal cue. *(Protected exception: `the_shoah` keeps its Solemn Witness Edition with `0` gamified Thinking Labs.)*
4. **All 10 Ecosystem Layers Mandatory per Unit:** Core `data/<unit>.json` (5-stage narrative + `100%` `concept_widget` + 5 Layer 3 Sources + 20-Q Quiz + Vocab + Glossary + Spotlight + Teacher Notes + Living Timeline + Mind Map) · Core KS3 v2 `ks3_scaffolding` · Full-Colour Textbook · Core v2 Pupil Workbook + Mark Scheme · Retrieval Companion + Answer Key · Literary Companion (JSON + Studio Audio + PDF) · Guided Source Tours · Museum V2 (6 Exhibits + Studio Audio Close-Looks) · Cinema Quick Stories · Studio Voices + Cloudflare R2 Sync.
5. **4-Wave Execution Lock:** Wave 1 (Prose + Eyes-First Commercial Visuals) → Wave 2 (Readability + Answerability + Open-Drawer Browser QA + User Sign-Off BEFORE paid TTS!) → Wave 3 (Studio Audio + Canonical Print + PNG Overflow QA + R2 Sync) → Wave 4 (All 12 Registries + `audit_new_unit_completeness.cjs` + Security/Sanitization).

### B. How We Stay 100% Evergreen Against the DfE Draft National Curriculum (30 Nov 2026)
- **Live DfE Timeline:** Draft consultation (*Education for all*) opened **30 Nov 2026** → closes **7 Feb 2027** → Final statutory curriculum publishes **Summer 2027** → First teaching **Sept 2028** (**academies legally bound** for the first time).
- **Evergreen Golden Rule:** **Never bake unconfirmed DfE draft jargon into voiced prose audio.** Bake the **7 no-regret historical shifts** natively into our modular units (every one already strengthens 2014 NC + Ofsted 2023!), and put official NC alignment badges strictly in **swappable cover/front-matter/website metadata** updated in 10 minutes once Summer 2027 statutory wording lands:
  1. **Full, Distinct 3-Year KS3 (Y7–9)** → Rebalances Year 7 from `17L` → `33L` with zero premature GCSE backwash.
  2. **Pre- & Post-11th-Century Bridging Theme** *(draft opening unit: `"Britain in its wider world: contested realms, connected peoples c. 1000 to c. 1250"`)* → Covered natively by `pre_1066_britain`, `ks3_migration_britain` (`AD 43–1905`), `medieval_england` (`1066–1381`), and `medieval_world_connected` (`c. 900–1500`).
  3. **British Isles: Union, Devolution & Four Nations** *(draft explicitly names "conflict and unity, union and devolution within the British Isles")* → Woven into `medieval_lives_and_wars` (Edward I, Wales & Bannockburn), `stuarts_civil_war` (James VI & I, Wars of the Three Kingdoms, Cromwell in Ireland), the `1707–1750` Making of Great Britain bridge, and `post_war_britain` (NI & 1997–99 Devolution).
  4. **Wider Worlds, Indigenous Societies & Global Flows** → Covered by `medieval_world_connected`, `australia` (First Nations), `early_modern_empires` (Aztec/Inca, Mughals, Ottomans, Ming/Qing), `first/second_british_empire`, and *"Meanwhile, Elsewhere..."* strips.
  5. **Explicit Disciplinary Strand (Material Artefacts, Oral History, Landscapes, Media Literacy & Contrasting Lenses/Scales)** → Uniform 3-Way Alignment + Museum V2 artefacts + `ks3_local_history_detective` (census, landscapes, memorials).
  6. **Cross-Cutting Oracy & Reading** → Studio Read-Aloud Audio + Literary Companions + 1-line Partner Talk prompts.
  7. **Embedded Diversity Without Tokenism** → Medieval women, Black Tudors/Lascars/Ayahs, 17th-century women & witchcraft, 5-region local history.

---

## 4. The Amazon Top-Level Ecosystem USP (Why Oxford, Collins, Hodder & CGP Cannot Copy This)

Your Amazon KS3 line isn't "just another monochrome textbook" — it is a **5-Pillar Living History Ecosystem** built on **100% copyright-proof interiors** (zero third-party photos or copyrighted modern extracts printed inside the paperback; all full-colour museum archives, narrated tours, and multimedia unlock via predictable corner QRs on `historystep.co.uk` with **zero student logins**):

| Pillar | What the Buyer Holds / Scans | Why It Destroys Competing KS3 Books on Amazon UK |
| :--- | :--- | :--- |
| **1. Reusable Living Textbook** *(A4 B&W, `£10.99–£12.99`)* | Calm 5-stage Counsell narrative prose, `d3-geo` Hub maps, 12-milestone timelines, Key Figures/Vocab dossiers, *"Meanwhile, Elsewhere..."* global strips, Unit Trackers, and Full Printed Answer Key. | Built for **exercise-book classrooms** & Home-Ed families; 100% HistoryStep IP = zero copyright risk, 5+ year reusable school capital stock. |
| **2. Paired Consumable Workbook** *(Separate A4 B&W, `<= 110p`, `£2.15` flat print, `£8.99–£9.99`)* | Exact 1-to-1 spread mirror of the Textbook: Open Cornell Notes Verso + 8-Family Thinking Lab Recto + Partner Talk/Oracy cue + QR-Anchored Source Challenges + 2-Minute Parent/Self-Mark Guide. | Schools reuse Textbooks & reorder Workbooks annually; Home-Ed families buy the 2-book pair (`£20` basket!) for zero page-flipping. |
| **3. Corner QR #1 (Lesson Launchpad): Studio Read-Aloud + Literary Companion** | British Studio Audio read-along for every stage + 3-Voice **Home Read-Aloud Literary Companion** (true micro-stories, public-domain verse/literature, eyewitness letters). | Unbeatable SEND / dyslexia / EAL / bedtime-reading Home-Ed hook (`£0` extra print cost). *(All 35/35 Literary Companions cleared for commercial print as of `28 Dec 2026` — `the_shoah` Story 7 & `cold_war` Story 2 swapped to UK+US PD/Hub prose.)* |
| **4. Corner QR #2 (Evidence & Quiz): Full-Colour Source Tours + 20-Q Self-Marking Quiz** | Full-colour museum primary sources with Two-Voice British Historian Audio Tours + 20-question interactive quiz & Arcade. | Delivers full-colour museum sources to a monochrome paperback at £0 colour print cost. |
| **5. Unit Opener & Finale QRs: Cinema Quick Story + Unexpected Museum** | **60-Second Cinema Quick Story** unit trailer on the Opener Page + **Unexpected Museum** 6-exhibit curated artefact gallery & Audio Close-Looks on the Unit Finale! | Turns every unit into an interactive museum & documentary experience — **zero** competitor has this. |

### International Scope Lock (Zero Wasted Effort)
- **✅ British International Schools (COBIS / BSO / FOBISIA / BSME):** **FREE HIGH-ROI WIN.** They teach England NC KS3 → IGCSE (`0470`/`4HI1`, both already live on HistoryStep!). Adding `early_modern_empires` + `ks3_migration_britain` + nationalising Hampshire-titled enquiries unlocks them automatically.
- **⚠️ Cambridge Lower Secondary (`0839` "Past") & IB MYP:** **1-page Cross-Framework Mapping PDF on `/international/` ONLY** — zero separate books.
- **❌ US Middle School (Grades 6–8 / Amazon.com KS3 Textbooks):** **DO NOT HYBRIDISE.** Keep `"KS3 History · Year 7/8/9 · England National Curriculum"` loud on UK Amazon books. Reserve Amazon.com expansion strictly for **non-"KS3" age-banded narrative read-alouds** (*5-Minute True History Stories, Ages 11–15*) later.

---

## 5. Master Build & Upgrade Execution Queue (All 23 KS3 Units, Zero Omissions)

### Step 0 — Engine Reset *(✅ DONE — 26 Dec 2026)*
- [x] Upgraded `scripts/audit_ks3_writing_engine.cjs`, `.agents/skills/ks3-publishing-engine/SKILL.md`, and `package.json` (`audit:ks3:writing`, `audit:ks3:v3`, `audit:ks3:pedagogy`) to **Evergreen KS3 v3**: dynamically discovers all KS3 units, retires `PEEL` & `two_features`, enforces `1` focused writing task/lesson across all 7 second-order skills, enforces **3-Way Alignment Lock** (`Enquiry Question ↔ Thinking Lab ↔ Extended Writing Task`), requires explicit `year_group` (`Year 7`/`8`/`9`/`Modular KS3`) & `100%` `concept_widget` coverage, enforces `>= 4` distinct Thinking Lab concepts per 5+ lesson unit, and tracks Partner Talk/Oracy prompts. Baseline verified `Exit 0` (`119`-item legacy queue cleanly tracked); strict-v3 auto-enforced on all new/v3 units; `audit:ks3:pedagogy` `12/12 PASS`.

### Stage 1 — Unify All 16 Existing KS3 Units *(All Unlocked!)*
- [x] **Stage 1A (`$0` TTS — 13 Active Units · ✅ DONE 26 Dec 2026):** Uniformity sweep complete across `water_and_sanitation`, `medieval_world_connected`, `first_british_empire`, `age_of_revolutions`, `industrialisation_and_empire`, `second_british_empire`, `australia`, `great_war`, `interwar_ww2`, `the_shoah`, `cold_war`, `us_civil_rights`, `post_war_britain`: **`37` grounded Lab↔Task realignments**, **all `PEEL` / `PEE` acronyms stripped**, **`2` legacy `two_features` retired** in `the_shoah` (recompiled `36/36 ✅ OPTIMAL`, `0px` overflow, R2 synced `8/8`), **`81/81` Partner Talk / Oracy prompts** added & rendered via `.ks3-oracy-rehearsal-bar` (KS3-only), explicit `Year 7` / `Year 8` / `Year 9` tags + `"ks3_standard": "v3"`, **`13/13` SHA-1 prose locks verified (`$0.00` TTS)**, `audit:ks3:v3` `0` violations, `audit:ks3:pedagogy` `12/12`, `audit:workbook-questions` `968/968`, `audit:freshness` `13/13`, `audit:stages` `71/71`, `audit:security` PASS, `verify_sanitization` `20,510` files `0` issues, `npm run build` PASS, 4-audience Chromium QA `0` errors / `0px` overflow. *(Note: both post-1956 web Literary Companion extracts in `the_shoah` [Dimbleby/Levi] & `cold_war` [Truman diary] were replaced on `28 Dec 2026` with UK+US PD/original HistoryStep narratives + delta Studio TTS & R2 sync, and Hampshire/Portsmouth L1 enquiry & cover headers on `industrialisation_and_empire` & `second_british_empire` were nationalised on `28 Dec 2026` [`$0.00` TTS].)*
- [x] **Stage 1B (All 3 Newly Unlocked Units — Full Core KS3 v2/v3 Upgrade · ✅ DONE 26 Dec 2026, `$0.00` TTS — `16/16` KS3 v3 & `15/15` Core v2 COMPLETE!):**
  - [x] **`monarchy_religion_power`** *(✅ DONE — 26 Dec 2026, `$0.00` TTS)* → Upgraded to **Core KS3 Edition v2/v3 (`Year 8`, 5L, `1517–1689`)**, 16p Pupil Workbook (`16/16 ✅ OPTIMAL`, `0px` overflow, R2 synced `7/7`), `100%` `concept_widget`s (5/5), 5 Core v2 Thinking Labs (`chronological_causal_web`, Elizabeth `living_graph`, Armada `regime_comparison_matrix`, Hill 1972 vs Morrill 1993 `historian_extract_audit`, Hobbes *Leviathan* 1651 `centrepiece_source_halo`), 3-Way Alignment, zero `PEEL`/zero `two_features`, 5/5 Partner Talk cues, byte-for-byte SHA-1 prose lock. *(Preserves all 16 paid Studio tours & 6 Museum exhibits; permanently locked at 5L Core v2/v3 — old 7L blueprint retired 28 Dec 2026 as superseded by `stuarts_civil_war` (6L) + `medieval_lives_and_wars` L5.)*
  - [x] **`medieval_england`** *(✅ DONE — 26 Dec 2026, `$0.00` TTS, local commit)* → Upgraded to **Core KS3 Edition v2/v3 (`Year 7`, 5L)**, 16p Pupil Workbook (`16/16 ✅ OPTIMAL`, `0px` overflow, R2 synced `7/7`), 5 Core v2 Thinking Labs (`chronological_causal_web`, `regime_comparison_matrix`, Harley MS 5102 `centrepiece_source_halo`, Holt 1965 vs Carpenter 2015 `historian_extract_audit`, `consequence_shockwave_audit`), 3-Way Alignment, zero `PEEL`/zero `two_features`, 5/5 Partner Talk cues, byte-for-byte SHA-1 prose lock (`14/16` KS3 v3, `13/13` Core v2 Workbooks & Scaffolding).
  - [x] **`great_war_part2`** *(✅ DONE — 26 Dec 2026, `$0.00` TTS, batch-pushed with `medieval_england`)* → Upgraded to **Core KS3 Edition v2/v3 (`Year 9`, 5L)**, 16p Pupil Workbook (`16/16 ✅ OPTIMAL`, `0px` overflow, R2 synced `7/7`), `100%` `concept_widget`s (5/5), 5 Core v2 Thinking Labs (`chronological_causal_web`, Taylor 1963 vs Sheffield 2001 `historian_extract_audit`, Imperial `regime_comparison_matrix`, Home Front `living_graph`, Will Dyson `"1940 Class"` `centrepiece_source_halo`), 3-Way Alignment, zero `PEEL`/zero `two_features`, 5/5 Partner Talk cues, byte-for-byte SHA-1 prose lock (`15/16` KS3 v3, `14/14` Core v2 Workbooks & Scaffolding).

### Stage 2 — Build All 7 Brand-New KS3 Units *(Full 10-Layer Ecosystem, Identical Per-Unit Standard — `7/7` Stage 2 COMPLETE · `23/23` KS3 Units 100% LIVE!)*
| Order | Unit ID | Title & Scope | L | Year | Core Gaps & DfE Forecast Threads Covered |
| :-: | :--- | :--- | :-: | :-: | :--- |
| **1** | `ks3_migration_britain` | **Migration to Britain Through Time (`c. AD 43–1905`)** — **✅ COMPLETE (`27 Dec 2026`, `DW:8/8✅`, `FM: Cin✅ Tour+Tr✅ Mus✅`)** | 6 | Y7 | DfE Pre/Post-11th C. Bridge + 73% school demand + Black Tudors/Lascars/Ayahs/Irish/Jewish; hands off cleanly to Windrush (`post_war_britain`). |
| **2** | `stuarts_civil_war` | **A World Turned Upside Down: Stuarts, Civil War, Witchcraft & 1689 (`1603–1689`)** — **✅ COMPLETE (`27 Dec 2026`, `DW:8/8✅`, `FM: Cin✅ Tour+Tr✅ Mus✅`)** | 6 | Y8 | Pairs cleanly after `monarchy_religion_power` L1–L3 Tudors; Gunpowder Plot, **Wars of the Three Kingdoms (Four Nations)**, 1645–47 Witchcraft Craze, Cromwell & Ireland, Plague/Fire, 1689 Bill of Rights. |
| **3** | `ks3_local_history_detective` | **Local History Detective Toolkit** *(5 regional exemplars + `?town=`/`?school=`)* — **✅ COMPLETE (`27 Dec 2026`, `DW:8/8✅`, `FM: Cin✅ Tour+Tr✅ Mus✅`, `13` R2 PDFs, `80` R2 MP3s)** | 5 | Mod. | Statutory Local History for every school outside Hampshire; landscapes, census, parish records, high street & war memorials. |
| **4** | `pre_1066_britain` | **Before 1066: Thinking Like a Historian & Early Britain** — **✅ COMPLETE (`27 Dec 2026`, `DW:8/8✅`, `FM: Cin✅ Tour+Tr✅ Mus✅`, `13` R2 PDFs, `86` R2 MP3s, pushed `79310f4c3`)** | 5 | Y7 | Y7 September induction + archaeology/material culture/chronology + Iron Age/Romans/Anglo-Saxons/Vikings → 1066 bridge. |
| **5** | `medieval_lives_and_wars` | **Medieval Lives, Faith, Women & Divided Kingdoms (`1100–1485`)** — **✅ COMPLETE (`27 Dec 2026`, `DW:8/8✅`, `FM: Cin✅ Tour+Tr✅ Mus✅`, `13` R2 PDFs, `100` balanced MCQs)** | 5 | Y7 | Closes Ofsted's missing 15th century (`1381–1485`); Medieval Church/peasants, Medieval Women, **Edward I/Wales/Scotland (Four Nations)**, Agincourt/Joan of Arc, Bosworth 1485. |
| **6** | `early_modern_empires` | **Gunpowder & Oceanic Empires (`c. 1450–1750`)** — **✅ COMPLETE (`28 Dec 2026`, `DW:8/8✅`, `FM: Cin✅ Tour+Tr✅ Mus✅`, `14/14` R2 PDFs + `144/144` R2 Studio MP3s HTTP 200)** | 6 | Y8 | Plugs `1500–1750` global blank; Ottomans, Mughal India *before* EIC conquest, Ming/Qing China, Renaissance/Science, **Aztec/Inca indigenous societies**; #1 British International School magnet. |
| **7** | `russia_china_revolutions` | **Revolutions of the East: Russia & China (`1900–1976`)** — **✅ COMPLETE (`28 Dec 2026`, `DW:8/8✅`, `FM: Cin✅ Tour+Tr✅ Mus✅`, `14/14` R2 PDFs + `146/146` R2 Studio MP3s HTTP 200 — `23/23` KS3 = 100%!)** | 6 | Y9 | DfE statutory world examples + Oak Y9 + East Asian British International Schools (adapts existing GCSE research cleanly at KS3 level). |

### Stage 3 — Amazon KDP KS3 Print Lineup *(Zero Orphans Across All 23 Units — Lock ISBNs Post-Summer 2027 Confirmed DfE NC!)*

| Amazon Product | Units Included (Deduplicated!) | Target Specs & Pricing |
| :--- | :--- | :--- |
| **Book 1: Year 7 Living Textbook + Paired Workbook**<br>*Early Britain, Medieval Worlds & Migration* | `pre_1066_britain` (5L) · `medieval_england` (5L) · `medieval_lives_and_wars` (5L) · `medieval_world_connected` (6L) · `ks3_migration_britain` (6L) · `water_and_sanitation` (6L) = **33L** | TB: `~156p` (**£11.99**) · WB: `~104p` (**£8.99**, `£2.15` flat!) |
| **Book 2: Year 8 Living Textbook + Paired Workbook**<br>*Tudors, Stuarts, Global Empires, Slavery & Industry* | `monarchy_religion_power` (L1–L3 Tudors + optional L5 capstone) · `stuarts_civil_war` (6L) + *2p 1707–1750 Union/Great Britain Hinge* · `early_modern_empires` (6L) · `first_british_empire` (**Slavery, Resistance & Abolition**, 7L) · `industrialisation_and_empire` (5L, deduplicated) · `second_british_empire` (6L) = **33–34L** | TB: `~160p` (**£12.99**) · WB: `~104p` (**£9.99**, `£2.15` flat!) |
| **Book 3: Year 9 Living Textbook + Paired Workbook**<br>*Revolutions, World Wars, The Shoah & Modern Britain* | `age_of_revolutions` (7L) · `great_war` + `great_war_part2` (10L, drop redundant masterclass) · `interwar_ww2` (6L) · `the_shoah` (7L, strictly solemn) · `cold_war` (6–7L) · `us_civil_rights` (6L) · `post_war_britain` (5–6L, L1 deduplicated → Interwar Britain + NI/Devolution) = **~46L** *(trim cleanly to ~40–42L for crisp `~176p` print!)* | TB: `~176p` (**£12.99**) · WB: `~110p` (**£9.99**, `£2.15` flat!) |
| **5 Standalone KS3 Depth Paperbacks** *(Oxford *Migration Nation* Model — High-Margin Niche Search!)* | 1. *Migration to Britain (AD 43–Present)* · 2. *Gunpowder & Oceanic Empires (1450–1750)* · 3. *First Nations, Convicts & Frontier Australia* · 4. *Russia & China in Revolution (1900–1976)* · 5. *The KS3 Local History Detective Guide* | `64–80p` A4 B&W (`£2.15` flat print → **£2.64–£3.24 net royalty** @ **£7.99–£8.99**!) |
