# AQA GCSE (9–1) History (8145) — Past-Paper & Specification Depth Audit

> **Audit Scope & Read-Only Lock:** Strictly **READ-ONLY** audit across all **11 live AQA GCSE (9–1) History (`8145`) units** on HistoryStep (2 Paper 1A Period Studies, 4 Paper 1B Wider World Depth Studies, 3 Paper 2A Thematic Studies, 2 Paper 2B British Depth + Historic Environment Studies).
>
> **Universal Finished-Unit Narrative-Block Lock:** All 11 units pass `node scripts/audit_gcse_spec_word_lock.cjs <unit> --strict` with **0 Narrative KT gaps | 0 Infographic KT gaps** (`1,347` total spec clauses checked). Zero files under `data/*.json`, `public/data/*.json`, `units/*/data.js`, `public/audio/`, `public/pdfs/`, or `scripts/` were edited; zero TTS was run; zero git commits or pushes were made. Every finding below isolates **genuine past-paper answerability gaps, unit-wide or lesson-level compression bottlenecks, missing paragraph indexing, or literal prose defects** — never cosmetic Flesch-Kincaid or readability tweaks.

**Audit Date:** 23 December 2026  
**Baseline Commit:** `d5ebbb9d3` (`docs(skills): codify Step 7 past-paper stimulus audit & remediation protocol`)  
**Methodology:** Step 7 (*Real Past-Paper Stimulus Stress Test & Surgical Remediation Protocol*) in [exam-specification-word-lock-engine/SKILL.md](file:///c:/Projects/the-history-revision-hub/.agents/skills/exam-specification-word-lock-engine/SKILL.md) + [AGENTS.md](file:///c:/Projects/the-history-revision-hub/.agents/AGENTS.md) (§4.3).  
**Past-Paper Corpus:** Real AQA `8145` questions, sources/interpretations inserts, and specified Historic Environment sites from **2018–2025** (plus official AQA rotating Historic Environment site schedule for **2026–2029**). Where web snippets only confirmed a partial series overview rather than verbatim wording, rows are tagged *`(partial)`* rather than extrapolated.

---

## 1. Executive Dashboard — All 11 Live AQA 8145 Units Ranked

Ranked from most exam-ready (`#1`) to highest remediation priority (`#11`):

| Rank | Unit (`Option`) | Paper | L / B / Words | Avg L / B | Min–Max B (`<95w`) | `[X.Y]` Tags | Spec Lock (`--strict`) | Exam Qs / Mocks / Dossiers | RED | AMBER | Copy-Paste / Hygiene Flags | Status | Primary Fix Route |
|---:|---|---|---:|---:|---:|---:|---|---:|---:|---:|---|---|---|
| **1** | [`aqa_conflict_interwar`](file:///c:/Projects/the-history-revision-hub/data/aqa_conflict_interwar.json) (`8145/1B/B`) | 1B | 12 / 60 / 7,227w | 602w / 120w | 96–135w (`0`) | 60/60 | 115 clauses • **0 gaps** | 36 / 3 / 18 | **0** | **2** | None | **GREEN** | **$0.00 TTS** (minor polish on League mechanics & minor treaties) |
| **2** | [`aqa_elizabethan_england`](file:///c:/Projects/the-history-revision-hub/data/aqa_elizabethan_england.json) (`8145/2B/C`) | 2B | 13 / 65 / 7,325w | 563w / 113w | 96–135w (`0`) | 65/65 | 111 clauses • **0 gaps** | 35 / 3 / 18 | **0*** | **3** | Repeated year prefix in `L13B2–B4` headings | **GREEN** | **$0.00 TTS** (`2027–29` sites complete; archive 2023 site stays in `SRC/EP/KI`) |
| **3** | [`aqa_norman_england`](file:///c:/Projects/the-history-revision-hub/data/aqa_norman_england.json) (`8145/2B/A`) | 2B | 13 / 65 / 7,076w | 544w / 109w | 90–138w (`2`) | 65/65 | 139 clauses • **0 gaps** | 39 / 3 / 18 | **0*** | **4** | `L13B2` typo: *"the **2027** Battle of Hastings (14 Oct 1066)"* | **GREEN** | **$0.00 TTS** now; fix `L13B2` wording + `L12B3`/`L13B5` on refresh |
| **4** | [`aqa_germany`](file:///c:/Projects/the-history-revision-hub/data/aqa_germany.json) (`8145/1A/B`) | 1A | 12 / 60 / 7,091w | 591w / 118w | 101–149w (`0`) | 60/60 | 160 clauses • **0 gaps** | 51 / 3 / 18 | **0** | **4** | None (`6/12` lessons use `4+8+12` subset) | **GREEN** | **$0.00 TTS** (`L10`/`L12` Part 3 crowding managed via WAGOLLs & sources) |
| **5** | [`aqa_america_opportunity`](file:///c:/Projects/the-history-revision-hub/data/aqa_america_opportunity.json) (`8145/1A/D`) | 1A | 12 / 60 / 6,870w | 573w / 115w | 93–138w (`1`) | 60/60 | 161 clauses • **0 gaps** | 48 / 3 / 18 | **0** | **5** | `L7` ends at `8m` (no `12m` Q6); `0` prose glitches | **GREEN / AMBER** | **$0.00 TTS** now; optional `L8` delta refresh (Japanese-American internment / WPB) |
| **6** | [`aqa_conflict_ww1`](file:///c:/Projects/the-history-revision-hub/data/aqa_conflict_ww1.json) (`8145/1B/A`) | 1B | 12 / 60 / 6,178w | 515w / 103w | 85–120w (`7`) | 60/60 | 130 clauses • **0 gaps** | 36 / 3 / 18 | **0** | **4** | None | **AMBER** | **$0.00 TTS** first; selective lift of `L7B3` (85w), `L10B2` (89w), `L5B5` (89w) |
| **7** | [`aqa_cold_war`](file:///c:/Projects/the-history-revision-hub/data/aqa_cold_war.json) (`8145/1B/C`) | 1B | 12 / 60 / 6,400w | 533w / 107w | 87–129w (`4`) | 60/60 | 72 clauses • **0 gaps** | 33 / 3 / 18 | **0** | **5** | `3` lessons omit `4m` Q1 (`16+8`, `8+16`, `12+16`) | **AMBER** | **$0.00 TTS** (`Novikov`, `NPT`, `Ping-Pong` + 3 Q1s); selective `L7` (471w) lift |
| **8** | [`aqa_health_people`](file:///c:/Projects/the-history-revision-hub/data/aqa_health_people.json) (`8145/2A/A`) | 2A | 16 / 80 / 8,417w | 526w / 105w | 86–116w (`6`) | 80/80 | 149 clauses • **0 gaps** | 34 / 3 / 20 | **0** | **5** | `L9B4` wording repeat: *"Lister met fierce opposition to Lister"* | **AMBER** | **$0.00 TTS** (`104.5 KB` mock bank!); fix `L9B4` + add `Semmelweis` & lift `L11B3` (86w) |
| **9** | [`aqa_power_people`](file:///c:/Projects/the-history-revision-hub/data/aqa_power_people.json) (`8145/2A/B`) | 2A | 16 / 80 / 8,681w | 543w / 109w | 87–129w (`9`) | 80/80 | 102 clauses • **0 gaps** | 44 / 3 / 25 | **0** | **5** | **RAW SPEC-PASTE (`DUP7G`):** `L11B1` & `L11B5` literal *"protest and change: campaigning groups and their methods and impact"* | **AMBER** | **$0.00 TTS** now; **priority 2-block prose fix** on `L11B1`/`L11B5` + `William of Orange`/`Short-Long Parliament` |
| **10** | [`aqa_migration_empires`](file:///c:/Projects/the-history-revision-hub/data/aqa_migration_empires.json) (`8145/2A/C`) | 2A | 16 / 80 / **6,432w** | **402w / 80w** | **68–92w (`80`!)** | **0/80** | 107 clauses • **0 gaps** | 28 / 3 / 26 | **2** | **6** | **100% `<95w` (`80/80`)** + **0/80 `[X.Y]`** tags | **RED** | **$0.00 TTS** emergency patch (`Virginia 1624`, `EFTA 1960`) **→ Full Wave 2 prose & `[X.Y]` expansion** |
| **11** | [`aqa_conflict_asia`](file:///c:/Projects/the-history-revision-hub/data/aqa_conflict_asia.json) (`8145/1B/D`) | 1B | 12 / 60 / **4,301w** | **358w / 72w** | **62–84w (`60`!)** | **0/60** | 131 clauses • **0 gaps** | 36 / 4 / 18 | **2** | **6** | **100% `<95w` (`60/60`)** + **0/60 `[X.Y]`** tags | **RED** | **Full Wave 2 prose expansion** (`72w → 110–125w/B` + `[X.Y]` tags) + `$0.00 TTS` model/source bridges |

*\*For the two Paper 2B units (`aqa_norman_england`, `aqa_elizabethan_england`), `RED = 0` reflects the **active 2027–2029 specified Historic Environment exam cycle**. Retired historical sites are flagged as `AMBER` (e.g., 2023 `Sheffield Manor Lodge` is present in `SRC/EP/KI` but absent from `L11` prose; 2024 `Wales & Marcher Earls` lacks named castles like Chepstow/Rhuddlan).*

---

## 2. Key Cross-Unit Takeaways

1. **Stark Proof That `0` Spec Word-Lock Gaps ≠ GCSE Level 4 Readiness:** All **11/11** units pass `audit_gcse_spec_word_lock.cjs --strict` (`0` narrative gaps, `0` infographic gaps). Yet two live units suffer **100% sub-95w compression and zero `[X.Y]` paragraph indexing**:
   - **`aqa_conflict_asia` (`8145/1B/D`):** **4,301w total** (`358w/L`, **`72w/B`**, range `62–84w`, **`60/60 < 95w`**, **`0/60 [X.Y]`**) — **30–40% shorter** than every other 12-lesson Paper 1 unit (`6,178–7,227w`).
   - **`aqa_migration_empires` (`8145/2A/C`):** **6,432w total** (`402w/L`, **`80w/B`**, range `68–92w`, **`80/80 < 95w`**, **`0/80 [X.Y]`**) — **24–26% shorter** than its Paper 2A peers (`8,417w` & `8,681w`), AND misses **two verified 2023–2024 real past-paper targets** (`Virginia 1624` in **June 2024 Q3**; `EFTA 1960` in **June 2023 Q1**).
2. **Literal Raw Spec-Paste Glitch Caught in `aqa_power_people`:** Identical in pattern to Edexcel `american_west L12B4`, **`aqa_power_people L11B1`** prints *"focused **protest and change: campaigning groups and their methods and impact** transformed British society peacefully"* and **`L11B5`** repeats *"explains **campaigning groups and their methods and impact** across Victorian Britain"*. Plus **`aqa_health_people L9B4`** duplicates `"Lister"` (*"Lister met fierce opposition to Lister across Britain"*), and **`aqa_norman_england L13B2`** prints *"the **2027** Battle of Hastings (14 October 1066)"*.
3. **2026–2029 Rotating Historic Environment Sites Are Already Built & Aligned (`2B/A` & `2B/C`):**
   - Verified official **AQA 8145** rotations:
     - **Norman England (`8145/2B/A`):** 2023 Yorkshire | 2024 Wales | 2025 Durham Cathedral | **2026 Pevensey Castle** | **2027 Battle of Hastings** | **2028 The White Tower** | **2029 Castle Acre Priory**.
     - **Elizabethan England (`8145/2B/C`):** 2022 Lord Leycester Hospital | 2023 Sheffield Manor Lodge | 2024 Americas & Drake's Circumnavigation (1577–80) | 2025 Hardwick Hall | **2026 The Globe** | **2027 The Spanish Armada** | **2028 Kenilworth Castle** | **2029 Burghley's Almshouses**.
   - Both live `L13` Studio Hub lessons and all 3 dedicated `Mock Paper 1–3` Q4 essays are **100% locked to 2027–2029**, AND 2025–2026 sites (`Durham Cathedral`, `Pevensey Castle`, `Hardwick Hall`, `The Globe`) are also strongly covered in main narrative lessons.
4. **Exam-Practice Tariff Hygiene & Rotation Observations (No Major Board Errors):**
   - Every single essay model (`≥ 8m`) across **all 419 `exam_practice` questions** in all 11 units holds **`0` parentheses `(...)`** — 100% clean against `audit_model_calibration.cjs`!
   - **`aqa_conflict_asia` `12m` items** are legitimate Paper 1B **Q2 Source Utility (`12m`)** questions (rotating `Q2 12m` vs `Q4 16+4m` across `L1–L12`: 4 lessons carry Q4 `16+4m` — `L4, L7, L10, L12`).
   - **`aqa_migration_empires`** rotates Part-end Q4s cleanly (`L4, L8, L12, L16`), though total `exam_practice` count (`28` Qs / `16L`) is the lowest per-lesson volume in the cohort.
   - Minor imbalances worth tidying at **`$0.00 TTS`**: `aqa_america_opportunity L7` stops at `8m` (no `12m` Q6); `aqa_cold_war` omits `4m` Q1 on 3 lessons; `aqa_germany` runs `4+8+12` (skipping Q2/Q4) on 6/12 lessons.
5. **Recent AQA 8145 Format Check:** Unlike Pearson Edexcel's June 2025 split Q1(a)/Q1(b) Consequences adjustment, **AQA `8145` Paper 1A (`4/4/8/4/8/12`), Paper 1B (`4/12/8/16+4`), Paper 2A (`8/8/8/16+4`), and Paper 2B (`8/8/8/16`)** retained identical question structures and mark tariffs throughout **2018–2025**. *(Note: only the rotating Paper 2B Historic Environment site changes annually.)*

---

## 3. Grading Rubric & Zero-TTS (`$0.00`) Patch Targets

- **RED (Missing Stimulus / Unanswerable / Severe Compression):** A verified real 2018–2025 AQA past-paper question, stimulus focus, or source subject is missing from student `narrative_blocks` (cannot be recalled from prose alone), **OR** unit-wide prose sits far below GCSE Level 4 density (`<85w/B` avg with `100% <95w`).
- **AMBER (Thin / Crowded):** A standalone major past-paper topic is compressed into a `<95w` block, shares a single lesson with 3+ other major exam topics, or lacks specific high-mark named entities/depth needed for Level 3 / Level 4 answers.
- **GREEN (Exam-Ready):** Chronological, named-entity, and causal detail inside `narrative_blocks` equips a Year 11 student for top-band marks independently.

| Unit | Unit JSON (`exam_practice`, `sources`, `key_individuals`, `mock_exams`) | Dedicated Mock Bank File | Size |
|---|---|---|---:|
| `aqa_germany` | `data/aqa_germany.json` | `src/engine/mock_exam_bank_aqa_germany.js` | 46.3 KB |
| `aqa_america_opportunity` | `data/aqa_america_opportunity.json` | `src/engine/mock_exam_bank_aqa_america_opportunity.js` | 49.0 KB |
| `aqa_conflict_ww1` | `data/aqa_conflict_ww1.json` | `src/engine/mock_exam_bank_aqa_conflict_ww1.js` | 69.4 KB |
| `aqa_conflict_interwar` | `data/aqa_conflict_interwar.json` | `src/engine/mock_exam_bank_aqa_conflict_interwar.js` | 68.5 KB |
| `aqa_cold_war` | `data/aqa_cold_war.json` | `src/engine/mock_exam_bank_aqa_cold_war.js` | 71.5 KB |
| `aqa_conflict_asia` | `data/aqa_conflict_asia.json` | `src/engine/mock_exam_bank_aqa_conflict_asia.js` | 62.4 KB |
| `aqa_health_people` | `data/aqa_health_people.json` | `src/engine/mock_exam_bank_aqa_health_people.js` | 104.5 KB |
| `aqa_power_people` | `data/aqa_power_people.json` | `src/engine/mock_exam_bank_aqa_power_people.js` | 66.5 KB |
| `aqa_migration_empires` | `data/aqa_migration_empires.json` | `src/engine/mock_exam_bank_aqa_migration_empires.js` | 78.2 KB |
| `aqa_norman_england` | `data/aqa_norman_england.json` | `src/engine/mock_exam_bank_aqa_norman_england.js` | 73.3 KB |
| `aqa_elizabethan_england` | `data/aqa_elizabethan_england.json` | `src/engine/mock_exam_bank_aqa_elizabethan_england.js` | 63.7 KB |

---

## 4. Unit-by-Unit Audit Breakdown

---

### 4.1 `aqa_germany` — Option `8145/1A/B` (Rank #4 · GREEN)
- **Spec file:** [`aqa_8145_germany.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_germany.json) (160 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **7,091w** (avg **591w/L**, **118w/B**, range `101–149w`, **0 `<95w`**, **60/60 `[X.Y]`**)
- **Exam / Mocks / Dossiers:** 51 `exam_practice` Qs (`4+8+12` ×6, `4+4+8+4+12` ×5, `4+4+8+4+12+4+4+12` ×1; 51 models, 0 parens), 3 mocks, 18 dossiers
- **Copy-Paste / Hygiene:** None.

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Kaiser Wilhelm II, Industrialisation, Socialism & the Navy Laws (1890–1914) | 573w | `116, 112, 115, 114, 116` |
| L2 | KT 1.2: Impact of the First World War, Abdication & Birth of the Weimar Republic (1914–1919) | 592w | `113, 118, 120, 121, 120` |
| L3 | KT 1.3: Weimar Democracy, Treaty of Versailles, Uprisings & Hyperinflation (1919–1923) | 585w | `113, 110, 126, 119, 117` |
| L4 | KT 1.4: Stresemann’s Recovery, Dawes & Young Plans, Diplomacy & Weimar Culture (1924–1929) | 580w | `109, 123, 126, 101, 121` |
| L5 | KT 2.1: Wall Street Crash, Mass Unemployment & Collapse of Weimar Governments (1929–1932) | 565w | `117, 115, 105, 116, 112` |
| L6 | KT 2.2: Appeal of Hitler, Nazi Propaganda, SA Violence & Fear of Communism (1929–1932) | 550w | `103, 104, 112, 113, 118` |
| L7 | KT 2.3: Backstairs Intrigue: Von Papen, Hindenburg & Hitler’s Appointment as Chancellor (Jan 1933) | 555w | `109, 109, 102, 130, 105` |
| L8 | KT 2.4: Establishing Dictatorship: Reichstag Fire, Enabling Act, Night of the Long Knives & Führer (1933–1934) | 578w | `113, 126, 111, 117, 111` |
| L9 | KT 3.1: Economic Changes & the Impact of the Second World War (1933–1945) | 632w | `122, 121, 128, 127, 134` |
| L10 | KT 3.2: Social Policy: Women, Youth, Education & Religion (1933–1945) | 609w | `128, 124, 115, 118, 124` |
| L11 | KT 3.3: Racial Policy & Persecution: Eugenics, Nuremberg Laws, Kristallnacht & the Final Solution (1933–1945) | 630w | `133, 117, 129, 121, 130` |
| L12 | KT 3.4: Control, Propaganda, Terror & Opposition (1933–1945) | 642w | `127, 117, 127, 122, 149` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Verified AQA Prompt / Insert Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1–Q3 | Interpretations: Opposition to Hitler / resistance | `L12B4–B5` (271w: Edelweiss Pirates, Swing Youth, Bonhoeffer, White Rose, July Bomb Plot) | **GREEN** | **$0.00 TTS:** `Kreisau Circle` / `Beck` / `Tresckow` already in `SRC/EP/KI`; surface in mock plan |
| 2018 Q4 | *Describe two problems facing Weimar Republic, 1919–23* *(partial)* | `L3B2–B4` (355w: Versailles, Spartacists, Kapp, Munich Putsch, Ruhr, hyperinflation) | **GREEN** | — |
| 2018 Q5 | *In what ways were lives of women affected by Nazi policies?* *(partial)* | `L10B1` (128w: 3K, dismissals, university cap, marriage loans, Mother’s Cross, Lebensborn) | **AMBER (A1)** | **$0.00 TTS:** Crowded `L10` (Women + Youth + Education + Religion in 1 lesson); add `Scholtz-Klink` / `NSF` note in `L10` WAGOLL |
| 2019 Q1–Q3 | Interpretations: The Stresemann Era, 1924–29 (Shirer extract) | `L4B1–B3, B5` (479w: Rentenmark, Dawes, Young, Locarno, League, fragile loans) | **GREEN** | — |
| 2020 Q1–Q3 | Interpretations: German attitudes / anti-Semitism under Nazis *(partial)* | `L11B1–B5` (630w: boycott, Nuremberg Laws, Kristallnacht, Final Solution) | **GREEN** | — |
| 2021 Q1–Q3 | Interpretations: Appeal of Hitler & Nazi support *(partial)* | `L6B1–B5` (550w) | **GREEN** | — |
| 2022 Q1–Q3 | Interpretations: Workers / living standards (`Hamburg dockers` insert) | `L9B1–B3` (371w: Schacht, Goering/Four-Year Plan, DAF, KdF, SdA, Volkswagen) | **GREEN** | — |
| 2022 Q4–Q6 | Late 1932 political intrigue / appointment Jan 1933 *(partial)* | `L7B1–B5` (555w: von Papen, Schleicher, Hindenburg, Jan 1933) | **GREEN** | — |
| 2023 Q1–Q3 | Interpretations: Stability of Golden Twenties, 1924–29 *(partial)* | `L4B1–B5` (580w) | **GREEN** | — |
| 2023 Q5 | *In what ways were lives of German people affected by the Depression, 1929–32?* | `L5B1–B5` (565w) | **GREEN** | — |
| 2024 Q1–Q3 | Interpretations: Nazi terror & police state *(partial)* | `L12B1` (127w) + `L8B2–B4` (SS, Gestapo, Dachau) | **AMBER (A2)** | **$0.00 TTS:** `L12` packs 4 major topics (Terror, Propaganda, Culture, Opposition); add dedicated `Volksgerichtshof` / block-warden source link |
| 2024 Q5 | *In what ways were lives of German people affected by the culture of Weimar Germany?* | `L4B4` (**101w** — shortest block in unit; Bauhaus, Dix, Dietrich, cabaret, cinema) | **AMBER (A3)** | **$0.00 TTS:** Deepen `L4` `exam_practice` WAGOLL with `George Grosz` / `Metropolis` / conservative backlash contrast |
| 2024 Q6 | *Which had greater impact 1919–23: • political unrest • economic problems?* | `L3B2–B5` (472w: both bullets rich) | **GREEN** | — |
| 2025 Q1–Q3 | Interpretations: Why Germans supported the Nazi Party | `L6B1–B5` (550w) | **GREEN** | — |
| 2025 Q5 | *In what ways did Nazi racial policies affect lives before 1939?* | `L11B1–B3` (379w: strong on Jewish persecution; pre-1939 non-Jewish groups lighter) | **AMBER (A4)** | **$0.00 TTS:** Add explicit pre-1939 non-Jewish note (disabled, Roma/Sinti, Jehovah’s Witnesses) in `L11` `exam_practice` tip |
| 2025 Q6 | *Which had more impact after 1933: • Nazi economic policies • Nazi culture and censorship?* | `L9B1–B3` (371w) + `L12B2–B3` (244w: Olympics, Reich Chamber of Culture, book burning, Degenerate Art) | **GREEN** | — |

---

### 4.2 `aqa_america_opportunity` — Option `8145/1A/D` (Rank #5 · GREEN / AMBER)
- **Spec file:** [`aqa_8145_america_opportunity.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_america_opportunity.json) (161 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **6,870w** (avg **573w/L**, **115w/B**, range `93–138w`, **1 `<95w`:** `L12B3` 93w, **60/60 `[X.Y]`**)
- **Exam / Mocks / Dossiers:** 48 `exam_practice` Qs (`4+8+12` ×6, `4+4+8+4+12` ×5, `4+4+8+4+8` ×1 [`L7` omits Q6 `12m`]; 48 models, 0 parens), 3 mocks, 18 dossiers
- **Copy-Paste / Hygiene:** **0** prose glitches. Minor tariff omission on `L7` (ends at `Q5 8m` rather than `Q6 12m`).

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: The 1920s Economic ‘Boom’: Mass Production, Republican Policies & Inequality (1920–1929) | 591w | `122, 109, 108, 125, 127` |
| L2 | KT 1.2: Roaring Twenties Popular Culture & the Changing Lives of Women (1920–1929) | 563w | `121, 107, 112, 111, 112` |
| L3 | KT 1.3: Prohibition, Speakeasies & Organised Crime: Why the ‘Noble Experiment’ Failed (1920–1933) | 557w | `116, 105, 114, 117, 105` |
| L4 | KT 1.4: A Divided Society: Immigration Restrictions, the Red Scare, Jim Crow & the Ku Klux Klan (1920–1929) | 585w | `112, 112, 106, 125, 130` |
| L5 | KT 2.1: The Wall Street Crash (1929) & the Great Depression (1929–1932) | 630w | `127, 127, 121, 121, 134` |
| L6 | KT 2.2: Franklin D. Roosevelt, the Hundred Days & the Alphabet Agencies (1933–1938) | 553w | `123, 102, 109, 105, 114` |
| L7 | KT 2.3: Effectiveness & Opposition to the New Deal (1933–1939) | 581w | `120, 122, 102, 122, 115` |
| L8 | KT 2.4: 1930s Popular Culture & the Impact of the Second World War (1930–1945) | 575w | `100, 109, 121, 121, 124` |
| L9 | KT 3.1: Post-War Affluence, Teenage Culture & McCarthyism (1945–1960) | 593w | `112, 121, 122, 122, 116` |
| L10 | KT 3.2: The Civil Rights Movement: Boycotts, Direct Action & Federal Laws (1954–1965) | 602w | `131, 122, 106, 105, 138` |
| L11 | KT 3.3: Malcolm X, Black Power & Urban Unrest (1965–1970) | 514w | `111, 102, 99, 99, 103` |
| L12 | KT 3.4: New Frontier, Great Society & the Women’s Movement (1960–1973) | 526w | `107, 110, 93, 110, 106` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Verified AQA Prompt / Insert Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1–Q3 | Interpretations: Martin Luther King & Civil Rights (Reagan 1983) | `L10B1–B5` (602w), `L11B1–B5` (514w) — 19/19 key concepts hit | **GREEN** | — |
| 2018 Q4 | *Describe two problems faced by President Hoover, 1929–32* | `L5B2–B5` (503w: Crash, banks, Hoovervilles, Dust Bowl) | **GREEN** | — |
| 2018 Q5 | *In what ways were lives of American people affected by the New Deal?* | `L6B1–B5` (553w) + `L7B1–B5` (581w) | **AMBER (A1)** | **$0.00 TTS:** `PWA`, `Dr Townsend`, and `Schechter ('Sick Chicken')` absent across all surfaces — add inside `L6–L7` WAGOLL/mock; add `12m` Q6 to `L7` |
| 2018 Q6 | *More important reason for 1920s problems: • social • economic?* | `L1B4–B5` + `L4B1–B5` (incl. Scopes, KKK, Jim Crow, Great Migration) | **GREEN** | — |
| 2019 Q1–Q3 | Interpretations: Prohibition | `L3B1–B5` (557w: Volstead, speakeasies, moonshine, Capone, 21st Amendment) | **GREEN** | `$0.00 TTS`: `Eliot Ness` already in `SRC/EP/KI` |
| 2021 Q1–Q3 | Interpretations: Immigrants in America in the 1920s *(partial)* | `L4B1–B3` (330w: Red Scare, quotas, Sacco & Vanzetti) | **GREEN** | — |
| 2022 Q1–Q3 | Interpretations: Post-war pop culture / Rock and Roll (Ventura vs Sinatra) | `L9B3` (122w: teenage market, Chuck Berry, Little Richard, Elvis, James Dean) | **AMBER (A2)** | **$0.00 TTS:** Add older-crooner backlash note (`Frank Sinatra` perspective) to `L9` `sources` |
| 2022 Q4 | *Describe two problems faced by people during the Depression* | `L5B1–B5` (630w) | **GREEN** | — |
| 2022 Q5 | *In what ways were lives affected by feminist movements?* | `L12B4–B5` (216w: Friedan, NOW, Equal Pay, Title IX, Roe v Wade, ERA) | **AMBER (A3)** | **$0.00 TTS:** `Gloria Steinem` / `Ms. Magazine` absent across all surfaces — fold into `L12` dossier/model; note `L12B3` is `93w` (`<95w`, Great Society) |
| 2023 Q1–Q3 | Interpretations: Lives of African Americans, 1950s–60s | `L10B1–B5` + `L11B1–B5` (1,116w) | **GREEN** | — |
| 2023 Q5–Q6 | Depression (`Q5`); 1920s • economic vs • social & cultural (`Q6`) | `L5`, `L1–L4` | **GREEN** | — |
| 2024 Q1–Q3 | Interpretations: Women in the 1920s (flappers & working women) | `L2B4–B5` (223w) | **GREEN** | — |
| 2024 Q4 | *Describe two problems faced by immigrants in the 1920s* | `L4B1–B3` (330w) | **GREEN** | — |
| 2024 Q5 | *In what ways were lives affected by developments in entertainment, 1920s?* | `L2B1–B3` (340w: cinema, radio, jazz, sport) | **GREEN** | — |
| 2024 Q6 | *More impact on America: • the New Deal • the Second World War?* | `L8B3–B5` (366w: Lend-Lease, Pearl Harbor, Liberty ships, Rosie, Double V, EO 8802, Detroit riots) | **AMBER (A4)** | **Wave 2 Optional Delta TTS (`L8B5`) / `$0.00` now:** **`Japanese-American internment`**, **`War Production Board`**, **`Zoot Suit Riots`**, and **`war bonds`** are absent across ALL surfaces — high-value inequality balance for `Q6`! |
| 2025 Q1–Q3 | Interpretations: American economy in the 1920s (Roberts 1970 vs Voitinsky 1945) | `L1B1–B5` (591w: boom, Ford, hire purchase, tariffs, overproduction) | **GREEN** | — |
| 2025 Q6 | *More impact post-WWII: • African-American rights • women’s rights?* | `L10–L12` (`L12B4–B5` 216w vs `L10–L11` 1,116w) | **AMBER (A5)** | **$0.00 TTS:** Rebalance Q6 mock model so women’s liberation has equal named-evidence weight to Civil Rights |

---

### 4.3 `aqa_conflict_ww1` — Option `8145/1B/A` (Rank #6 · AMBER)
- **Spec file:** [`aqa_8145_conflict_ww1.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_conflict_ww1.json) (130 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **6,178w** (avg **515w/L**, **103w/B**, range `85–120w`, **`7` `<95w`:** `L1B5` 90w, `L2B4` 92w, `L4B3` 94w, `L5B5` 89w, `L7B3` 85w, `L10B2` 89w, `L11B4` 90w; **60/60 `[X.Y]`**)
- **Exam / Mocks / Dossiers:** 36 `exam_practice` Qs (`4+8+16` ×6, `4+12+16` ×6; 36 models, 0 parens), 3 mocks, 18 dossiers
- **Copy-Paste / Hygiene:** None.

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: The Alliance System: Triple Alliance, Franco-Russian Alliance & Triple Entente (1894–1914) | 532w | `116, 114, 110, 102, 90` |
| L2 | KT 1.2: Anglo-German Rivalry: Weltpolitik, Colonial Tensions & the Naval Race (1897–1912) | 517w | `106, 99, 120, 92, 100` |
| L3 | KT 1.3: International Crises: Morocco (1905 & 1911) & the Balkans (1908–1913) | 511w | `106, 107, 96, 103, 99` |
| L4 | KT 1.4: Outbreak of War: Sarajevo, the July Crisis, Schlieffen Plan & Belgium (1914) | 508w | `113, 100, 94, 105, 96` |
| L5 | KT 2.1: The Schlieffen Plan: Reasons for Failure, Marne & Race to the Sea (1914) | 504w | `104, 108, 101, 102, 89` |
| L6 | KT 2.2: The Western Front: Trench Warfare, War of Attrition & New Technology (1914–1917) | 546w | `109, 106, 101, 120, 110` |
| L7 | KT 2.3: Key Battles on the Western Front: Verdun, the Somme & Passchendaele (1916–1917) | 509w | `106, 107, 85, 111, 100` |
| L8 | KT 2.4: The Wider War: Gallipoli (1915), Other Fronts & the War at Sea (1914–1917) | 512w | `95, 107, 108, 98, 104` |
| L9 | KT 3.1: Changes in the Allied Forces: Bolshevik Revolution, Brest-Litovsk & US Entry (1917–1918) | 507w | `102, 103, 96, 110, 96` |
| L10 | KT 3.2: Military Developments in 1918: Ludendorff’s Spring Offensive (March–July 1918) | 500w | `97, 89, 96, 111, 107` |
| L11 | KT 3.3: Military Developments in 1918: Battle of Amiens, Combined Arms & Hundred Days | 510w | `106, 101, 109, 90, 104` |
| L12 | KT 3.4: Germany Surrenders: Naval Blockade, Kiel Mutiny, Abdication & Armistice (1918) | 522w | `113, 105, 104, 103, 97` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Verified AQA Prompt / Insert Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q3 | *Write an account of how events in the Balkans in 1908 became an international crisis* | `L3B3–B5` (298w: Bosnian Crisis, Balkan Wars) | **GREEN** | — |
| 2019 Q3 | *Write an account of how the Schlieffen Plan led to problems in 1914* | `L4B3–B5` + `L5B1–B5` (799w; `L4B3` 94w, `L5B5` 89w) | **AMBER (A1)** | **Optional refresh:** Lift `L5B5` (89w) & `L4B3` (94w) slightly for crisp Marne→Race to Sea causation |
| 2020 Q3 | *Write an account of how trench warfare led to stalemate / attrition* *(partial)* | `L6B1–B5` (546w) | **GREEN** | — |
| 2021 Q3 | *Write an account of how Sarajevo assassination led to outbreak of WWI* | `L4B1–B5` (508w) | **GREEN** | — |
| 2022 Q3 | *Write an account of how Alliance System contributed to conflict in 1914* | `L1B1–B5` (532w; `L1B5` 90w) | **AMBER (A2)** | **$0.00 TTS:** `Dual Alliance (1879)` absent — note in `L1` `exam_practice` background |
| 2023 Q1–Q2 | Q1: US cartoon Nov 1918 Germany defeated; Q2: Dec 1916 German U-boat memo + Jan 1917 US navy poster | `L8B3–B5`, `L9B3–B5`, `L12B1–B5` | **GREEN** | — |
| 2023 Q3 | *Write an account of how the entry of America had an impact on WWI* | `L9B3–B5` (302w) | **GREEN** | — |
| 2024 Q1 | *Source A: 1901 French poster on Franco-Russian Alliance* | `L1B1` (116w) | **GREEN** | — |
| 2024 Q2 | *Sources B & C: German officer + British cartoon on 1918 Spring Offensive* | `L10B1–B5` (500w; **`L10B2` 89w**) | **AMBER (A3)** | **Wave 2 optional lift:** `L10B2` (89w) — add brief stormtrooper/artillery/exhaustion detail |
| 2024 Q3 | *Write an account of how the war at sea affected WWI* | `L8B3–B5` (310w: Jutland, Blockade, U-boats, Lusitania, convoys) | **GREEN** | `$0.00 TTS`: `Scarborough Raid (1914)` absent across all surfaces — optional minor mention in `L8` source note |
| 2025 Q3 | *Write an account of how WWI was affected by Russia’s withdrawal* | `L9B1–B2` (205w: Bolsheviks, Brest-Litovsk, troops freed west) | **GREEN** | — |
| 2025 Q4 | *Kaiser Wilhelm’s foreign policy was the main reason for outbreak of war* | `L2B1–B5` (517w; `L2B4` 92w — `Two-Power Standard` absent) | **AMBER (A4)** | **$0.00 TTS:** Add `Two-Power Standard` comparison inside `L2` WAGOLL; lift `L7B3` (85w, *thinnest block*) with `Pétain`/`Beaumont-Hamel` detail on refresh |

---

### 4.4 `aqa_conflict_interwar` — Option `8145/1B/B` (Rank #1 · GREEN — Cohort Benchmark)
- **Spec file:** [`aqa_8145_conflict_interwar.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_conflict_interwar.json) (115 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **7,227w** (avg **602w/L**, **120w/B**, range `96–135w`, **0 `<95w`**, **60/60 `[X.Y]`**)
- **Exam / Mocks / Dossiers:** 36 `exam_practice` Qs (`4+8+16` ×6, `4+12+16` ×6; 36 models, 0 parens), 3 mocks, 18 dossiers
- **Copy-Paste / Hygiene:** None. **Zero** glitches, **zero** duplicate stems, **zero** `<95w` blocks.

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: The Armistice & Aims of the Big Three: Clemenceau, Lloyd George & Wilson (1918–1919) | 581w | `121, 114, 105, 118, 123` |
| L2 | KT 1.2: The Treaty of Versailles: Territorial Losses, War Guilt, Reparations & Disarmament (1919) | 599w | `115, 124, 122, 117, 121` |
| L3 | KT 1.3: Reactions to Versailles: German Outrage, Allied Disagreements & Wider Treaties (1919–1923) | 611w | `120, 116, 125, 130, 120` |
| L4 | KT 1.4: Evaluating the Peacemakers: Treaty of Versailles Debates (1919) | 573w | `114, 117, 115, 125, 102` |
| L5 | KT 2.1: Formation, Covenant, Structure & Weaknesses of the League of Nations (1920) | 581w | `119, 118, 110, 116, 118` |
| L6 | KT 2.2: Early 1920s Successes & Failures: Aaland Islands, Upper Silesia, Corfu, Bulgaria & Commissions (1920–1925) | 612w | `128, 115, 124, 112, 133` |
| L7 | KT 2.3: Diplomacy Outside the League: Locarno, Kellogg-Briand & the Great Depression (1925–1933) | 601w | `122, 120, 115, 117, 127` |
| L8 | KT 2.4: Collapse of Collective Security: Manchurian Crisis (1931–33) & Abyssinian Crisis (1935–36) | 613w | `127, 127, 116, 115, 128` |
| L9 | KT 3.1: Hitler’s Foreign Policy Aims, Rearmament, Saar Plebiscite & Rhineland (1933–1936) | 618w | `126, 133, 122, 107, 130` |
| L10 | KT 3.2: Alliances, the Spanish Civil War, Anschluss & the Sudetenland Crisis (1936–1938) | 620w | `121, 117, 131, 129, 122` |
| L11 | KT 3.3: Appeasement & the Munich Agreement (1938): Arguments, Critics & Prague (1938–1939) | 601w | `135, 96, 121, 127, 122` |
| L12 | KT 3.4: The Road to War: Nazi-Soviet Pact (Aug 1939), Invasion of Poland & Responsibility for WWII (1939) | 617w | `126, 127, 112, 132, 120` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Verified AQA Prompt / Insert Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1–Q2 | Q1: 1919 Big Four "Cannon Fodder" cartoon; Q2: Churchill Oct 1938 Munich + Sept 1939 Nazi-Soviet Pact cartoon | `L1`, `L2`, `L11`, `L12` (all rich) | **GREEN** | — |
| 2022 Q1 | *Source A critical of League response to Abyssinian Crisis* | `L8B3–B5` (359w: Mussolini, Haile Selassie, Hoare-Laval, Suez, oil sanctions) | **GREEN** | `$0.00 TTS`: `Wal Wal` oasis (1934) minor trigger absent across surfaces |
| 2022 Q2 | *How useful are Sources B & C on policy of appeasement?* | `L11B1–B5` (601w; note `L11B2` 96w shortest in unit) | **GREEN** | — |
| 2023 Q1 | *Source A supports the Locarno Treaties* | `L7B1–B2` (242w: Locarno, Kellogg-Briand, Dawes) | **GREEN** | — |
| 2023 Q2 | *Sources B & C on League of Nations (humanitarian goals + 1931 US Manchuria cartoon)* | `L5B1–B5` (581w), `L6B1–B5` (612w), `L8B1–B2` (254w) | **AMBER (A1)** | **$0.00 TTS:** Unanimous voting / no standing army / Geneva Protocol (1924) are in `SRC/EP/KI` — ensure explicit prominence in `L5` utility WAGOLL |
| 2023 Q3 | *Write an account of the problems facing the peacemakers in 1919* | `L1B2–B5` (460w) + `L3B4` (130w, 5 wider treaties) | **AMBER (A2)** | **$0.00 TTS:** `Orlando` / secret `Treaty of London` in `SRC/EP/KI`; `L3B4` packs Saint-Germain, Trianon, Neuilly, Sèvres & Lausanne cleanly in 130w |
| 2023 Q4 | *‘German rearmament was the main cause of increased tension before WWII.’* | `L9B1–B5` (618w) + `L10–L12` | **GREEN** | — |
| 2024–2025 | *Series focus checks (Rhineland, League failure, appeasement)* *(partial)* | `L8–L12` (all 601–620w/L) | **GREEN** | — |

---

### 4.5 `aqa_cold_war` — Option `8145/1B/C` (Rank #7 · AMBER)
- **Spec file:** [`aqa_8145_cold_war.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_cold_war.json) (72 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **6,400w** (avg **533w/L**, **107w/B**, range `87–129w`, **`4` `<95w`:** `L3B5` 93w, `L5B2` 93w, `L7B3` 87w, `L7B4` 92w; **60/60 `[X.Y]`**)
- **Exam / Mocks / Dossiers:** 33 `exam_practice` Qs (`4+8+16` ×5, `12+4+16` ×1, `12+8+16` ×3, `16+8` ×1, `8+16` ×1, `12+16` ×1; 33 models, 0 parens), 3 mocks, 18 dossiers
- **Copy-Paste / Hygiene:** None in prose. **3 lessons** omit a `4m` Q1 practice item.

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Ideological Rivalry, Yalta & Potsdam (1945), Occupation Zones & the Atom Bomb | 519w | `105, 103, 99, 108, 104` |
| L2 | KT 1.2: The Iron Curtain, Soviet Expansion in Eastern Europe & Tito’s Yugoslavia (1945–48) | 541w | `108, 114, 109, 99, 111` |
| L3 | KT 1.3: US Containment & Soviet Retaliation: Truman Doctrine, Marshall Plan, Cominform & Comecon (1947–49) | 493w | `102, 98, 101, 99, 93` |
| L4 | KT 1.4: The Berlin Blockade & Airlift (1948–49): Division of Germany & Formation of NATO | 539w | `108, 103, 103, 114, 111` |
| L5 | KT 2.1: Cold War in Asia (I): Mao’s 1949 Communist Victory in China, Sino-Soviet Relations & the Korean War (1950–53) | 527w | `110, 93, 105, 110, 109` |
| L6 | KT 2.2: Cold War in Asia (II): French Defeat in Indochina, the Vietcong & Growing US Involvement in Vietnam | 527w | `105, 111, 108, 106, 97` |
| L7 | KT 2.3: Military & Technological Rivalry: Arms Race, Warsaw Pact (1955) & the Space Race (Sputnik to Apollo) | **471w** | `95, 96, 87, 92, 101` |
| L8 | KT 2.4: Khrushchev’s ‘Thaw’, the Hungarian Uprising (1956) & the U-2 Crisis / Paris Summit Collapse (1960) | 540w | `102, 99, 114, 123, 102` |
| L9 | KT 3.1: The Berlin Crisis & Construction of the Berlin Wall (1961): Causes, Kennedy’s Response & Impact | 595w | `115, 117, 120, 122, 121` |
| L10 | KT 3.2: Tensions Over Cuba: Castro’s Revolution, Bay of Pigs (1961) & the Cuban Missile Crisis (October 1962) | 569w | `111, 112, 101, 129, 116` |
| L11 | KT 3.3: The Prague Spring (1968): Dubček’s Reforms, Warsaw Pact Invasion & the Brezhnev Doctrine | 571w | `112, 123, 118, 111, 107` |
| L12 | KT 3.4: Sources of Tension, Soviet Human Rights & the Road to Détente and SALT I (1968–1972) | 508w | `98, 105, 102, 95, 108` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Verified AQA Prompt / Insert Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q3 | *Write an account of how building of Berlin Wall increased tensions* | `L9B1–B5` (595w) | **GREEN** | — |
| 2018 Q4 | *Korean War was main cause of Cold War spreading outside Europe* | `L5B2–B5` (417w; `L5B2` 93w) | **AMBER (A1)** | `L5` packs **both** China 1949 (**2025 Q1**) + Korean War 1950–53 (**2018/2024 Q4**); lift `L5B2` if refreshed |
| 2019 Q3 | *Write an account of how Yalta & Potsdam led to international tension* | `L1B1–B5` (519w) | **GREEN** | — |
| 2019 Q4 | *Main reason for tension 1958–61 was building of Berlin Wall* | `L9B1–B5` (595w) | **GREEN** | — |
| 2020 Q3 | *Write an account of how events in Cuba affected Cold War tensions* | `L10B1–B5` (569w) | **GREEN** | — |
| 2021 Q3 | *Write an account of how Truman Doctrine affected relations before 1949* | `L3B1–B5` (493w; `L3B5` 93w) | **AMBER (A2)** | **$0.00 TTS:** **`Novikov Telegram (1946)`** absent across ALL surfaces — add paired US/Soviet telegram contrast to `L2`/`L3` WAGOLL |
| 2022 Q3 | *Write an account of how events in Hungary 1956 affected Cold War* | `L8B1–B3` (315w) | **AMBER (A3)** | **$0.00 TTS:** `L8` pairs Hungary (`B1–B3`) with U-2/Paris Summit (`B4–B5`); add `Rákosi`/`Kádár` context in `L8` source/model |
| 2022 Q4 | *‘The U2 Crisis was the main reason tension developed during 1960s.’* | `L8B4–B5` (225w) + `L9–L11` | **GREEN** | — |
| 2023 Q3 | *Write an account of how tensions began to ease from end of 1960s* | `L12B1–B5` (508w) | **AMBER (A4)** | **$0.00 TTS:** **Nuclear Non-Proliferation Treaty (1968)** & **Ping-Pong Diplomacy (1971)** absent across ALL surfaces — add to `L12` model/sources |
| 2023 Q4 | *‘Events in Czechoslovakia were the main reason for increased tension after 1960.’* | `L11B1–B5` (571w) | **GREEN** | — |
| 2024 Q3 | *Write an account of how Prague Spring 1968 affected the Cold War* | `L11B1–B5` (571w) | **GREEN** | — |
| 2024 Q4 | *‘Events in Korea were the main reason for development of Cold War in 1950s.’* | `L5B2–B5` (417w) | **GREEN** | — |
| 2025 Q1 | *Source A: 1950 Chinese poster Mao & Stalin ('The flags of our friendship')* | `L5B1` (110w) | **GREEN** | — |
| 2025 Q2 | *Sources B & C: Eisenhower on Sputnik (Oct 1957) + 1963 Soviet poster (Tereshkova)* | `L7B3–B5` (280w — **`L7` = 471w, shortest non-compressed lesson!**) | **AMBER (A5)** | **Wave 2 selective lift:** `L7B3` (87w), `L7B4` (92w) + missing `Laika (1957)`; also add 3 missing `4m` Q1 items at `$0.00 TTS` |
| 2025 Q3 | *Write an account of how division of Germany affected Superpower relations, 1945–49* | `L4B1–B5` (539w) | **GREEN** | — |
| 2025 Q4 | *‘Cuban Missile Crisis was main reason for increased tension in 1960s.’* | `L10B1–B5` (569w) | **GREEN** | — |

---

### 4.6 `aqa_conflict_asia` — Option `8145/1B/D` (Rank #11 · RED — Extreme Compression)
- **Spec file:** [`aqa_8145_conflict_asia.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_conflict_asia.json) (131 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **`4,301w`!** (avg **`358w/L`**, **`72w/B`**, range **`62–84w`**, **`60/60` = 100% `<95w`!!**, **`0/60` `[X.Y]` paragraph indexing!!**)
- **Exam / Mocks / Dossiers:** 36 `exam_practice` Qs (rotating Paper 1B `Q1 4m` + `Q3 8m` + either `Q2 12m` [×8 lessons] or `Q4 16+4m` [×4 lessons: `L4, L7, L10, L12`]; 36 models, 0 parens), 4 mocks (1 Pack + 3 Summative), 18 dossiers
- **Copy-Paste / Hygiene:** Zero copy-paste/spec-paste glitches — **pure unit-wide compression deficit** (**30–40% shorter** than every other Paper 1 unit on HistoryStep!).

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Origins of the Korean War: Division, Containment & the 1950 Invasion | **388w** | `83, 77, 81, 79, 68` |
| L2 | KT 1.2: UN Intervention, the Inchon Landings & the Push to the Yalu River (1950) | **351w** | `76, 69, 68, 65, 73` |
| L3 | KT 1.3: China Enters the War & the Dismissal of General MacArthur (1950–1951) | **337w** | `72, 69, 69, 64, 63` |
| L4 | KT 1.4: Trench Stalemate, Peace Talks & the Impact of the Korean War (1951–1953) | **350w** | `67, 72, 71, 67, 73` |
| L5 | KT 2.1: Dien Bien Phu, the Geneva Accords & Diem’s South Vietnam (1954–1960) | **370w** | `81, 69, 70, 79, 71` |
| L6 | KT 2.2: Kennedy, Strategic Hamlets & the Gulf of Tonkin Escalation (1961–1965) | **373w** | `77, 78, 76, 71, 71` |
| L7 | KT 2.3: Guerrilla Warfare Versus US High-Tech Tactics in Vietnam (1965–1968) | **348w** | `65, 72, 67, 74, 70` |
| L8 | KT 2.4: The Tet Offensive & the My Lai Massacre: Turning Points of 1968 | **365w** | `71, 67, 74, 74, 79` |
| L9 | KT 3.1: Nixon, Vietnamisation & Expansion Into Cambodia and Laos (1969–1972) | **368w** | `67, 73, 74, 70, 84` |
| L10 | KT 3.2: US Media Coverage, the Anti-War Movement & Kent State (1965–1971) | **359w** | `72, 77, 71, 75, 64` |
| L11 | KT 3.3: The Paris Peace Accords & the Fall of Saigon (1973–1975) | **349w** | `71, 62, 74, 70, 72` |
| L12 | KT 3.4: Why the USA Failed in Vietnam: Factors & Legacy (1954–1975) | **343w** | `73, 67, 63, 71, 69` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Verified AQA Prompt / Insert Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1–Q2 | Q1: 1965 Chinese poster; Q2: Paton Davies report + 1952 Korean casualties cartoon | `L4` (350w), `L7` (348w) | **AMBER (A1)** | **Wave 2 expansion:** `L4` Korean casualties/stalemate compressed into `67–73w` blocks |
| 2022 Q1–Q2 | Q1: May 1970 Kent State cartoon; Q2: Sources on Korean War | `L1–L4` (1,426w across 4 lessons), `L10B3` (~71w!) | **AMBER (A2)** | **Wave 2 expansion:** Korean War lessons avg `356w/L` vs `591–602w/L` benchmark! |
| 2023 Q1 | *Source A: North Korean leaflet opposing US involvement* | `L1B1–B5` (388w; `68–83w`/B) | **AMBER (A3)** | **Wave 2 expansion** |
| 2023 Q2 | *Sources B & C: General Giap 1996 + Feb 1968 Tet cartoon* | `L8B1–B3` (~212w across 3 tiny blocks; `L8B1` 71w) | **AMBER (A4)** | **Wave 2 expansion:** Add `Khe Sanh` / Giap’s political-vs-military objective |
| 2023 Q3 | *Write an account of how Geneva Agreement 1954 led to conflict* | `L5B2–B5` (289w) | **GREEN** *(thin)* | Lift to `110w+/B` in Wave 2 |
| 2023 Q4 | *‘Kent State was main reason US public opinion turned against Vietnam.’* | `L10` (**359w** total across 5 blocks!) | **RED (R1)** | **Wave 2 prose expansion:** Single-paragraph mini-blocks lack `Living Room War`, `Jackson State`, `Fulbright`, draft-resistance stats, and Cronkite causal depth for Level 4 16+4m essays |
| 2024 Q1 | *Source A: 1975 Vietnamese poster, Fall of Saigon* | `L11` (**349w**; `L11B2` **62w** — shortest block in entire 11-unit cohort!) | **RED (R2)** | **Wave 2 prose expansion + `$0.00` bridge:** **`Case-Church Amendment (1973)`** absent across all surfaces |
| 2024 Q2 | *Sources B & C: Nixon handling of fighting in SE Asia, 1969–72* | `L9` (368w) | **AMBER (A5)** | **`Phoenix Programme`** absent across ALL surfaces; add `Easter Offensive` / `Linebacker` depth |
| 2024 Q3 | *Write an account of how China’s Oct 1950 entry led to MacArthur’s dismissal (Apr 1951)* | `L3` (**337w** — shortest lesson in entire 11-unit cohort!) | **AMBER (A6)** | **Wave 2 expansion:** Lift `L3` from `337w` (`63–72w/B`) to `~550w` (`105–115w/B`) |
| 2024 Q4 | *‘Opposition in USA was main reason USA failed in Vietnam.’* | `L12` (**343w**; **`hearts and minds`** phrase in `SRC/EP/KI/MB` only, absent from prose) | **GREEN** *(thin)* | Lift `L12` alongside unit-wide Wave 2 expansion |
| 2025 Q1 | *Source A: Feb 1972 US TV Guide — Nixon & Zhou Enlai in China* | `L9` (`Ping-Pong`/`Détente` absent) | **AMBER** | Fold into Wave 2 `L9` expansion (`$0.00` in `L9` `sources` now) |
| 2025 Q2 | *Sources B & C: Apr 1954 secret US report + July 1954 Australian domino cartoon* | `L5B1–B2` (150w) | **GREEN** *(thin)* | Lift in Wave 2 |
| 2025 Q3 | *Write an account of how Gulf of Tonkin 1964 escalated US involvement* | `L6B3–B5` (~218w) | **GREEN** *(thin)* | Lift in Wave 2 |
| 2025 Q4 | *‘Tet Offensive was main reason America failed to win Vietnam War.’* | `L8` (365w) + `L12` (343w) | **AMBER** | **Wave 2 expansion** (same core compression bottleneck) |

> **Why `aqa_conflict_asia` Ranks #11:** Despite holding 131/131 spec keywords and 4 solid mocks, every single lesson is **62–84w per block** with **zero `[X.Y]` paragraph indexing** — forcing Wave 2 to expand prose to `105–125w/B` (2 clean `[X.Y]` paragraphs each) + delta Studio TTS across `60` blocks to match sibling AQA units (`aqa_conflict_interwar` `7,227w`, `aqa_germany` `7,091w`).

---

### 4.7 `aqa_health_people` — Option `8145/2A/A` (Rank #8 · AMBER)
- **Spec file:** [`aqa_8145_health_people.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_health_people.json) (149 word-lock clauses, **0 gaps**)
- **Structure:** 16 lessons, 80 blocks, **8,417w** (avg **526w/L**, **105w/B**, range `86–116w`, **`6` `<95w`:** `L5B1` 93w, `L6B5` 91w, `L8B2` 91w, `L8B4` 93w, `L11B3` 86w, `L12B3` 91w; **80/80 `[X.Y]`**)
- **Exam / Mocks / Dossiers:** 34 `exam_practice` Qs (`8+8` ×11, `8+16` ×3, `8+16+8` ×2; 34 models, 0 parens), 3 mocks (**`104.5 KB`** — largest mock bank in cohort!), 20 dossiers
- **Copy-Paste / Hygiene:** **1 minor duplicate-noun phrasing defect**: `L9B4` reads *"Lister met fierce **opposition to Lister** across Britain."*

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Supernatural & Natural Beliefs: Hippocrates, Galen, Four Humours & Medieval Doctors | 516w | `102, 102, 107, 104, 101` |
| L2 | KT 1.2: Medieval Surgery, Barber-Surgeons, John of Arderne & Islamic Medicine | 514w | `107, 100, 98, 107, 102` |
| L3 | KT 1.3: Medieval Public Health: Monasteries vs Towns & the Christian Church | 514w | `100, 103, 103, 99, 109` |
| L4 | KT 1.4: The Black Death in Britain (1348–1350): Beliefs, Treatments & Consequences | 526w | `107, 107, 105, 101, 106` |
| L5 | KT 2.1: Challenging Galen: Vesalius, Ambroise Paré & William Harvey’s Circulation of Blood | 528w | `93, 113, 113, 105, 104` |
| L6 | KT 2.2: Dealing with Disease: Great Plague of 1665, Quackery & Voluntary Hospitals (Thomas Coram) | 500w | `100, 99, 109, 101, 91` |
| L7 | KT 2.3: Scientific Surgery & Enlightenment Practice: John Hunter & Changing Medical Training | 528w | `107, 111, 105, 105, 100` |
| L8 | KT 2.4: Prevention of Disease: Edward Jenner, Smallpox Vaccination & Public Opposition | **498w** | `109, 91, 106, 93, 99` |
| L9 | KT 3.1: Fighting Pain & Infection: James Simpson (Chloroform), Joseph Lister & Aseptic Surgery | 557w | `108, 108, 116, 111, 114` |
| L10 | KT 3.2: The Germ Theory Revolution: Louis Pasteur, Robert Koch, Paul Ehrlich & Magic Bullets | 544w | `113, 113, 101, 112, 105` |
| L11 | KT 3.3: Industrial Towns, Cholera & John Snow’s Broad Street Pump (1854) | 528w | `109, 112, 86, 115, 106` |
| L12 | KT 3.4: Public Health Reform: The Great Stink, Joseph Bazalgette & the 1875 Public Health Act | 517w | `115, 102, 91, 103, 106` |
| L13 | KT 4.1: Modern Pharmaceutical Breakthroughs: Fleming, Florey, Chain, Penicillin & Antibiotic Resistance | 545w | `105, 115, 109, 111, 105` |
| L14 | KT 4.2: Impact of War & Technology: WWI/WWII Surgery (Gillies, McIndoe), X-Rays, DNA & Keyhole Surgery | 532w | `108, 114, 113, 100, 97` |
| L15 | KT 4.3: Welfare State Origins: Booth & Rowntree, Liberal Social Reforms (1906–11) & Beveridge Report (1942) | 547w | `115, 112, 107, 108, 105` |
| L16 | KT 4.4: Creation of the NHS (1948), Modern Public Health Debates & Weighing AQA’s 7 Factors | 523w | `103, 103, 108, 107, 102` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Verified AQA Prompt / Insert Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1 | *Source A: 19thC public health (Thames pollution / Gillray)* | `L11–L12` (1,045w) | **GREEN** | — |
| 2019 Q1 | *Source A: Vaccination* | `L8` (**498w**, `L8B2` 91w, `L8B4` 93w) | **AMBER (A1)** | **$0.00 TTS** (mock bank huge); optional refresh lifts `L8B2`/`B4` |
| 2022 Q1 | *Source A: 2017 WHO poster on antibiotic resistance* | `L13B5` (105w) | **GREEN** | — |
| 2022 Q3 | *Explain two ways work of Paré and Lister was similar* | `L5B3` (113w) + `L9B3–B5` (341w) | **AMBER (A2)** | **1-block refresh:** Fix `L9B4` `"opposition to Lister"` repeat & add **`Ignaz Semmelweis`** (absent across ALL surfaces) |
| 2022 Q4 | *Has role of individual been main factor in public health?* | `L3`, `L11–L12`, `L15–L16` | **GREEN** | — |
| 2023 Q1 | *Source A: 1852 Punch 'A Court for King Cholera' (John Leech)* | `L11` (528w; **`L11B3` = 86w**, thinnest block!) | **AMBER (A3)** | Lift `L11B3` (86w) + add `King Cholera` / `Leech` cartoon link in `L11` sources (`$0.00 TTS`) |
| 2023 Q2 | *Explain significance of treatments used by medieval doctors* | `L1B1–B5` (516w) | **AMBER (A4)** | `$0.00 TTS`: `Fountains Abbey` absent across all surfaces (common monastic sanitation example); verify `L1B4` urine chart note |
| 2023 Q3 | *Explain two ways work of Edward Jenner and Robert Koch was similar* | `L8` (498w) + `L10` (544w) | **GREEN** | — |
| 2023 Q4 | *Has chance been the main factor in development of medicine?* | Cross-unit (`L8`, `L10`, `L13`, `L16B5`) | **GREEN** | — |
| 2024 Q1 | *Source A: 1942 cartoon on Beveridge Report* | `L15B5` (105w — Five Giants, *"cradle to the grave"*, 600k copies) | **GREEN** | — |
| 2024 Q2 | *Explain significance of the Renaissance for medicine in Britain* | `L5` (528w; `L5B1` 93w — packs **Vesalius + Paré + Harvey** into 1 lesson!) | **AMBER (A5)** | `$0.00 TTS`: `De Humani Corporis Fabrica` already in `SRC/EP/KI`; surface explicitly in `L5` model |
| 2024 Q3 | *Explain two ways plague in Middle Ages & 19thC cholera were similar* | `L4` (526w) + `L11` (528w) | **GREEN** | — |
| 2024 Q4 | *Has role of individual been main factor in understanding causes of disease?* | `L1`, `L4`, `L5`, `L10`, `L11`, `L16` | **GREEN** | — |
| 2025 Q1 | *Source A: 1944/46 pharmaceutical advert on penicillin* | `L13B1–B4` (440w: Fleming, Florey, Chain, Heatley) | **GREEN** | — |
| 2025 Q2 | *Explain significance of Robert Koch for development of medicine* | `L10B2–B3` (214w) | **GREEN** | — |
| 2025 Q3 | *Explain two ways medieval hospitals & 18thC hospitals were similar* | `L3B2` + `L6B5` (**91w**: Westminster, Guy’s, St George’s, London, Coram) | **GREEN** *(thin `L6B5`)* | `$0.00 TTS`: note `dispensaries` / `Bedlam` contrast in `L6` model |
| 2025 Q4 | *Has role of individual been main factor in prevention of disease?* | `L8`, `L10`, `L12`, `L15–L16` | **GREEN** | Note: `1956 Clean Air Act` & `statins` absent from `L16B4` (`$0.00 TTS` modern prevention add) |

---

### 4.8 `aqa_power_people` — Option `8145/2A/B` (Rank #9 · AMBER — Raw Spec-Paste Defect!)
- **Spec file:** [`aqa_8145_power_people.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_power_people.json) (102 word-lock clauses, **0 gaps**)
- **Structure:** 16 lessons, 80 blocks, **8,681w** (avg **543w/L**, **109w/B**, range `87–129w`, **`9` `<95w`:** `L6B4` 92w, `L6B5` 87w, `L7B2` 93w, `L7B4` 94w, `L8B3` 92w, `L8B4` 92w, `L10B2` 94w, `L10B5` 92w, `L14B5` 94w; **80/80 `[X.Y]`**)
- **Exam / Mocks / Dossiers:** 44 `exam_practice` Qs (`8+8+8` ×9, `8+8+16` ×3, `8+8` ×3, `8+16` ×1; 44 models, 0 parens), 3 mocks, 25 dossiers
- **Copy-Paste / Hygiene (`URGENT NON-COSMETIC DEFECT`):**
  > [!WARNING]
  > Literal spec-heading text pasted into live student prose (`DUP7G` hit):
  > - **`L11B1`:** *"Between 1787 and 1875, focused **protest and change: campaigning groups and their methods and impact** transformed British society peacefully."*
  > - **`L11B5`:** *"Comparing all four movements explains **campaigning groups and their methods and impact** across Victorian Britain."*

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | Feudal Kingship, King John & the Road to Runnymede (c1170–1215) | 594w | `129, 124, 116, 105, 120` |
| L2 | Magna Carta: Terms, War & Short- and Long-Term Impact (1215–1225) | 562w | `120, 112, 113, 103, 114` |
| L3 | Henry III, Simon de Montfort & the Origins of Parliament (1258–1265) | 529w | `108, 109, 107, 100, 105` |
| L4 | The Peasants’ Revolt: Causes, Rebellion & Impact (1348–1381) | 532w | `108, 102, 108, 111, 103` |
| L5 | The Pilgrimage of Grace: Causes, Rising & Royal Reaction (1536–1537) | 571w | `120, 109, 117, 120, 105` |
| L6 | Causes of the English Revolution & Civil War (1603–1646) | **480w** | `101, 100, 100, 92, 87` |
| L7 | Political Radicalism, Charles I’s Trial & Cromwell’s Commonwealth (1646–1660) | 494w | `96, 93, 106, 94, 105` |
| L8 | The American Revolution & Right to Representation (1763–1783) | 488w | `98, 107, 92, 92, 99` |
| L9 | Radical Protest & the Great Reform Act of 1832 (1789–1867) | 543w | `111, 118, 116, 100, 98` |
| L10 | Chartism: Causes, Actions & Democratic Legacy (1836–1850s) | 507w | `108, 94, 104, 109, 92` |
| L11 | Campaigning Groups: Anti-Slavery, Anti-Corn Law & Social Reform (1787–1875) | 526w | `114, 104, 103, 110, 95` |
| L12 | Workers’ Movements & Trade Unionism (1824–1900) | 540w | `105, 115, 103, 122, 95` |
| L13 | Women’s Rights: Suffragists, Suffragettes & the Vote (1897–1928) | 584w | `122, 119, 123, 109, 111` |
| L14 | Women’s Rights: Progress Towards Equality (1945–Present) | 544w | `108, 125, 118, 99, 94` |
| L15 | Workers’ Rights: The 1926 General Strike & Trade Union Reform | 583w | `113, 120, 112, 126, 112` |
| L16 | Minority Rights: Multi-Racial Society, Brixton & Scarman (1948–Present) | 604w | `121, 119, 123, 125, 116` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Verified AQA Prompt / Insert Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1 | *Source A: Chartism* | `L10B1–B5` (507w; `L10B2` 94w, `L10B5` 92w) | **AMBER (A1)** | `$0.00 TTS` polish; lift `L10B2`/`B5` on refresh |
| 2018 Q2 | *Explain significance of American Revolution* | `L8` (**488w**, `L8B3` 92w, `L8B4` 92w) | **GREEN** | — |
| 2018 Q3 | *Compare Tolpuddle Martyrs with 1926 General Strike* | `L12` (540w) + `L15` (583w) | **GREEN** | — |
| 2019 Q2 | *Explain significance of General Strike* | `L15` (583w; Samuel Commission present in `L15B1`) | **GREEN** | — |
| 2019 Q3 | *Compare Peasants’ Revolt with 19thC Trade Unionism* | `L4` (532w) + `L12` (540w) | **GREEN** | — |
| 2019 Q4 | *Has war and violence been main factor in development of Parliament?* | Cross-unit (`L1–L9`, `L13`) | **GREEN** | — |
| 2022 Q1 | *Source A: Tolpuddle Martyrs* | `L12B1–B2` (220w) | **GREEN** | — |
| 2022 Q2 | *Explain significance of Brixton Riots (1981)* | `L16B3–B5` (364w) | **GREEN** | — |
| 2022 Q3 | *Explain two ways Magna Carta & Great Reform Act were similar* | `L2` (562w) + `L9` (543w) | **AMBER (A2)** | **$0.00 TTS:** `habeas corpus` absent across all surfaces — add inside `L2` comparison WAGOLL |
| 2022 Q4 | *Has ideas (equality/democracy) been main reason for protest?* | Cross-unit | **GREEN** | — |
| 2023 Q1 | *Source A: Peterloo / vote protest 19thC* | `L9B2` (118w) | **GREEN** | — |
| 2023 Q2 | *Explain significance of Anti-Slavery movement* | `L11B1` (114w — Equiano, Wedgwood, Clarkson, Wilberforce, Mary Prince, Heyrick, 1807/1833) | **AMBER (A3)** | **Priority 2-block prose fix:** Rewrite `L11B1` raw spec-paste; `Zong (1781)` already in `SRC/EP/KI` |
| 2023 Q3 | *Explain two ways barons vs John & Pilgrimage of Grace were similar* | `L1–L2` + `L5` (571w) | **GREEN** | — |
| 2023 Q4 | *Has role of individual been main factor in development of Parliament?* | Cross-unit | **GREEN** | — |
| 2024 Q1 | *Source A: Frances Trollope 1840 illustration — factory reform* | `L11B3` (103w: Oastler, Shaftesbury, Sadler, 1833/1842/1847 Acts) | **AMBER (A4)** | **$0.00 TTS:** `L11` packs 4 major movements; add `Frances Trollope` & `New Poor Law (1834) / workhouse` context inside `L11` sources |
| 2024 Q2 | *Explain significance of Magna Carta* | `L2` (562w) | **GREEN** | — |
| 2024 Q3 | *Explain two ways Chartist movement & women’s suffrage were similar* | `L10` (507w) + `L13` (584w) | **GREEN** | — |
| 2025 Q1 | *Source A: Jan Weesop painting — execution of Charles I (1649)* | `L6` (**480w** — thinnest lesson! `L6B4` 92w, `L6B5` 87w) + `L7` (494w) | **AMBER (A5)** | **$0.00 TTS:** `Short/Long Parliament` & `William of Orange / constitutional monarchy` absent across ALL surfaces — bridge immediately in `L6–L7` WAGOLLs |
| 2025 Q2 | *Explain significance of campaigns for factory & social reform 19thC* | `L11B3` (103w) + `L11B5` (95w) | **AMBER (A4)** | **Priority 2-block prose fix:** Rewrite **`L11B5`** raw spec-paste (`"campaigning groups and their methods and impact"`) |
| 2025 Q3 | *Explain two ways Peasants’ Revolt & Pilgrimage of Grace were similar* | `L4` (532w) + `L5` (571w) | **GREEN** | — |
| 2025 Q4 | *Have ideas (representation & democracy) been main factor in development of Parliament?* | Cross-unit | **GREEN** | — |

---

### 4.9 `aqa_migration_empires` — Option `8145/2A/C` (Rank #10 · RED — 2 Stimulus Misses + 80/80 `<95w`!)
- **Spec file:** [`aqa_8145_migration_empires.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_migration_empires.json) (107 word-lock clauses, **0 gaps**)
- **Structure:** 16 lessons, 80 blocks, **`6,432w`** (avg **`402w/L`**, **`80w/B`**, range **`68–92w`**, **`80/80` = 100% `<95w`!!**, **`0/80` `[X.Y]` paragraph indexing!!**)
- **Exam / Mocks / Dossiers:** 28 `exam_practice` Qs (`8+8` ×12, `16` ×4 on `L4, L8, L12, L16`; 28 models, 0 parens — lowest Q count per lesson in cohort), 3 mocks, 26 dossiers (highest in cohort!)
- **Copy-Paste / Hygiene:** Zero copy-paste/spec-paste glitches, **BUT** systemic short-block compression across every lesson + zero `[X.Y]` indexing.

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | Invasion: Vikings, Danelaw and Alfred’s Wessex (c790–954) | **405w** | `84, 82, 76, 83, 80` |
| L2 | North Sea Empire & Norman Kingdom: Cnut, Emma and 1066 (1002–1087) | **412w** | `85, 90, 82, 82, 73` |
| L3 | The Angevin Empire, Ireland and Losses Under King John (1154–1216) | **404w** | `84, 76, 88, 87, 69` |
| L4 | The Birth of English Identity: The Hundred Years’ War (1337–1453) | **382w** | `76, 77, 76, 71, 82` |
| L5 | Sugar and the Caribbean: Piracy, John Hawkins and the Slave Trade (c1550–1750) | **393w** | `89, 78, 83, 69, 74` |
| L6 | Colonisation in North America: Raleigh, Jamestown and the Pilgrim Fathers (1584–c1750) | **390w** | `79, 83, 69, 88, 71` |
| L7 | The War of Independence and Loss of the American Colonies (1754–1783) | **414w** | `82, 84, 80, 80, 88` |
| L8 | Migrants to and from Britain: Huguenots, Ulster Plantations and Highland Clearances (c1600–c1815) | **370w** | `77, 72, 75, 70, 76` |
| L9 | Expansion in India: The East India Company, Robert Clive and Warren Hastings (1600–1856) | **405w** | `77, 77, 82, 86, 83` |
| L10 | The Indian Rebellion (1857): Causes, Impact and the British Raj (1848–1900) | **420w** | `84, 92, 82, 78, 84` |
| L11 | Expansion in Africa: Scramble, Cecil Rhodes, the Boer War and Propaganda (c1800–1902) | **414w** | `88, 89, 77, 82, 78` |
| L12 | Victorian Migration: Irish, Jewish, Convict Transportation and Asians in Africa (c1800–1905) | **392w** | `83, 78, 82, 68, 81` |
| L13 | The End of Empire: World Wars, Suez, Gandhi, Nkrumah and Kenyatta (1914–1965) | **394w** | `76, 84, 83, 73, 78` |
| L14 | Legacy of Empire: Windrush, Claudia Jones and Migration from Asia and Africa (1948–1979) | **419w** | `83, 85, 85, 85, 81` |
| L15 | Legacy of Empire: The Commonwealth and the Falklands War (1949–1999) | **396w** | `78, 74, 83, 84, 77` |
| L16 | Britain and Europe: Cold War, EU Membership and Modern Migration (1945–Present) | **422w** | `91, 82, 78, 84, 87` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Verified AQA Prompt / Insert Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q2 | *Explain significance of the Hundred Years’ War* | `L4` (382w; `71–82w/B`) | **AMBER (A1)** | Wave 2 expand `L4` to `~540w` |
| 2019 Q2 | *Explain significance of the Slave Trade for Britain* | `L5B3` (83w) — **`triangular trade`, `Wilberforce`, `1807/1833 abolition` do NOT appear in `L5`!** (only `1` abolition hit in entire unit, at `L12B5`!) | **AMBER (A2)** | **$0.00 TTS** bridge in `L5` immediately; Wave 2 fold abolition & triangular trade into `L5` |
| 2019 Q3 | *Compare Huguenot migration with Jewish migration to Britain* | `L8` (**370w** — thinnest lesson!) + `L12B3` (`Palatines 1709`, `1656 readmission`, `Cable Street 1936` absent across ALL surfaces) | **AMBER (A3)** | **$0.00 TTS** source/model + Wave 2 expand `L8` |
| 2021 Q2 | *Explain significance of Alfred the Great* | `L1` (405w) | **GREEN** *(thin)* | Wave 2 lift |
| 2022 Q1 | *Source A: 1848 Punch cartoon 'Emigration – a remedy?' (John Leech)* | `L12` (392w; `L12B4` **68w** — thinnest block in unit!) | **AMBER (A4)** | Wave 2 lift `L12` + `$0.00 TTS` `Leech` source note |
| 2022 Q2 | *Explain significance of the ‘Angevin’ Empire* | `L3` (404w; `L3B5` 69w) | **GREEN** *(thin)* | Wave 2 lift |
| 2022 Q3 | *Explain two ways John Hawkins and Cecil Rhodes were similar* | `L5` (393w) + `L11` (414w) | **GREEN** *(thin)* | Wave 2 lift |
| **2023 Q1** | **Source A: 1960 cartoon on EFTA — *British attitudes to Common Market pre-1973*** | **`L16B1` (91w): `EFTA (European Free Trade Association, 1960)` is COMPLETELY ABSENT across ALL surfaces (`NARR/SRC/EP/KI/MB: NO`)!** | **RED (R1)** | **$0.00 TTS emergency patch** (`L16` `sources` + `exam_practice`) **+ Wave 2 prose fold-in** |
| 2023 Q2 | *Explain significance of creation of Danelaw for Anglo-Saxon England* | `L1` (405w) | **GREEN** *(thin)* | Wave 2 lift |
| 2023 Q3 | *Explain two ways Sir Walter Raleigh and Cecil Rhodes were similar* | `L6` (390w) + `L11` (414w) | **GREEN** *(thin)* | Wave 2 lift |
| 2023 Q4 | *Has war been main reason for growth of Britain’s empire?* | Cross-unit (`L1–L13`) | **GREEN** *(thin)* | — |
| 2024 Q1 | *Source A: Queen Victoria Golden Jubilee commemorative plate* | `L11` (414w; propaganda in title) | **AMBER (A5)** | `$0.00 TTS`: `Charles Gordon (Khartoum)` in `SRC/EP/KI` only, absent from prose |
| 2024 Q2 | *Explain significance of Hundred Years’ War for England* | `L4` (382w) | **AMBER (A1)** | Wave 2 lift |
| **2024 Q3** | ***Explain two ways Crown’s takeover of Virginia colony (1624) & Parliament’s control over EIC (1773) were similar*** | `L9` covers EIC `1773`. **Virginia Crown takeover of `1624` (`royal colony` / `royal charter`) is COMPLETELY ABSENT from `L6` prose (`NARR: NO`, `SRC/EP/KI: YES`)!** | **RED (R2)** | **$0.00 TTS check + WAGOLL immediately** **+ Wave 2 add 2 sentences in `L6B2` explaining 1622 attack → 1624 royal takeover** |
| 2024 Q4 | *Have economic factors been main factor in people settling in Britain?* | Cross-unit (`L1, L8, L12, L14, L16`) | **GREEN** *(thin)* | — |
| 2025 Q1 | *Source A: Feb 1900 US cartoon on Boer War* | `L11B3–B4` (159w) | **GREEN** *(thin)* | Wave 2 lift |
| 2025 Q2 | *Explain significance of the East India Company* | `L9` (405w) + `L10` (420w) | **GREEN** | — |
| 2025 Q3 | *Explain two ways colonies gaining independence in America & Africa were similar* | `L7` (414w) + `L13` (394w; `L13B2` 84w) | **AMBER (A6)** | **`Muhammad Ali Jinnah` (Partition)** & **Macmillan’s *“Winds of Change”* (1960)** absent across prose (`$0.00` bridge + Wave 2 prose lift) |
| 2025 Q4 | *Have economic factors been main cause of movement of people to & within Britain?* | Cross-unit (`L8, L12, L14, L16`) | **GREEN** *(thin)* | Add more `exam_practice` items across unit (`28` → `36–48`) at `$0.00 TTS` |

---

### 4.10 `aqa_norman_england` — Option `8145/2B/A` (Rank #3 · GREEN)
- **Spec file:** [`aqa_8145_norman_england.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_norman_england.json) (139 word-lock clauses, **0 gaps**)
- **Structure:** 13 lessons, 65 blocks, **7,076w** (avg **544w/L**, **109w/B**, range `90–138w`, **`2` `<95w`:** `L12B3` 91w, `L13B5` 90w; **65/65 `[X.Y]`**)
- **Exam / Mocks / Dossiers:** 39 `exam_practice` Qs (`8+8+8` ×12, `16+16+16` ×1; 39 models, 0 parens), 3 mocks (**2027 Battle of Hastings**, **2028 White Tower**, **2029 Castle Acre Priory**), 18 dossiers
- **Copy-Paste / Hygiene:** **1 minor wording glitch**: `L13B2` reads *"the battlefield of the **2027 Battle of Hastings** (14 October 1066)"* (should read *"the Battle of Hastings (14 October 1066)"* for 2027 candidates).

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Causes of Norman Conquest — Claimants and Claims (1066) | 525w | `112, 108, 101, 103, 101` |
| L2 | KT 1.2: Military Aspects — Stamford Bridge, Hastings & Tactics (1066) | 525w | `111, 103, 105, 98, 108` |
| L3 | KT 1.3: Establishing Control — Harrying, Castles & Revolts (1067–1075) | 615w | `123, 113, 121, 120, 138` |
| L4 | KT 1.4: William’s Government & William II’s Inheritance (1087–c1100) | 577w | `109, 114, 109, 123, 122` |
| L5 | KT 2.1: Feudalism, Landholding, Lordship & Patronage | 558w | `110, 106, 117, 109, 116` |
| L6 | KT 2.2: Law, Justice, Forest Laws & the Domesday Book | 551w | `119, 114, 108, 107, 103` |
| L7 | KT 2.3: Continuity & Change in Rural Villages (c1066–c1100) | 537w | `114, 96, 109, 113, 105` |
| L8 | KT 2.4: Norman Towns, Trade, Guilds & Social Consequences | 531w | `106, 105, 111, 105, 104` |
| L9 | KT 3.1: The Anglo-Saxon Church & Archbishop Lanfranc’s Reforms | 526w | `100, 103, 108, 103, 112` |
| L10 | KT 3.2: Cathedrals, Romanesque Architecture, Wealth & Education | 515w | `109, 96, 100, 109, 101` |
| L11 | KT 3.3: Crown, Papacy, William II Rufus & Archbishop Anselm | 573w | `119, 123, 114, 106, 111` |
| L12 | KT 3.4: Norman Monasticism, Cluniac Orders & Monastic Life | 535w | `117, 104, 91, 114, 109` |
| L13 | KT 4.1: Historic Environment Studio Hub — Hastings, White Tower & Castle Acre | 508w | `106, 113, 98, 101, 90` |

#### Past-Paper Stress Test Matrix (2018–2025 + 2026–2029 Specified Sites)
| Year / Q | Verified AQA Prompt / Site | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2019 / **2026 HE** | *Pevensey Castle* | Covered across `L2–L3`, `L13B2` | **GREEN** | — |
| 2022 Q1–Q3 | Q1: 1066 throne dispute; Q2: Norman knights; Q3: English towns | `L1` (525w), `L5` (558w), `L8` (531w) | **GREEN** | — |
| 2022 / **2029 HE** | *Castle Acre Priory* (Q4) | `L12` + `L13B4` (101w: Warenne II, Lewes, Barnack West Front, reredorter, Prior’s Lodging) + Mock 3 Q4 | **GREEN** | — |
| 2023 Q1–Q3 | Q1: Legal system (Huscroft); Q2: Towns; Q3: English Church | `L6B2–B3` (222w), `L8` (531w), `L9–L11` (1,614w) | **AMBER (A1)** | `$0.00 TTS`: `trial by combat` & `hue and cry` phrasing present in `SRC/EP/KI/MB` (prose uses `trial by battle`) |
| 2023 Q4 (arch.) | *Yorkshire after the Norman Conquest* | `L3B3` (Harrying of the North) | **GREEN** | — |
| 2024 Q1–Q3 | Q1: Towns; Q2: Death of Edward Confessor; Q3: Monasteries changed | `L8` (531w), `L1` (525w), `L12` (535w; **`L12B3` 91w**) | **AMBER (A2)** | Lift `L12B3` (91w) + add `scriptorium`/`infirmary` monastic-life detail on future refresh |
| 2024 Q4 (arch.) | *Wales & the Norman Conquest, c1066–c1100* | `Marcher` earldoms present, **archived site** | **AMBER (A3)** | `$0.00 TTS`: `Chepstow`, `Rhuddlan`, `FitzOsbern`, `Gruffudd` absent from prose (retired 2024 site) |
| 2025 Q1–Q3 | Q1: Towns & villages (Huscroft 2005); Q2: Domesday Book; Q3: Revolts | `L7–L8` (1,068w), `L6` (551w), `L3` (615w) | **GREEN** | — |
| 2025 Q4 (HE) | *Durham Cathedral* | `L10` (515w: St Calais, Cuthbert, rib vault, Romanesque) | **GREEN** | — |
| **2027 Q4 (HE)** | **The Battle of Hastings (1066)** | `L2` (525w) + `L13B2` (113w: Pevensey, Senlac Ridge, shieldwall, feigned retreat, Telham Hill, Battle Abbey) + Mock 1 Q4 | **AMBER (A4)** | Fix `"the 2027 Battle of Hastings"` typo in `L13B2` on next audio refresh; optional `Malfosse` note (`$0.00 TTS` in Mock 1) |
| **2028 Q4 (HE)** | **The White Tower, London** | `L13B3` (98w: 1078, Gundulf, 27m, 4.6m walls, Caen limestone, St John’s Chapel) + Mock 2 Q4 | **GREEN** | Minor note: explicit phrase `"Tower of London"` & `L13B5` (90w) polish optional |

---

### 4.11 `aqa_elizabethan_england` — Option `8145/2B/C` (Rank #2 · GREEN)
- **Spec file:** [`aqa_8145_elizabethan_england.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/aqa_8145_elizabethan_england.json) (111 word-lock clauses, **0 gaps**)
- **Structure:** 13 lessons, 65 blocks, **7,325w** (avg **563w/L**, **113w/B**, range `96–135w`, **0 `<95w`**, **65/65 `[X.Y]`**)
- **Exam / Mocks / Dossiers:** 35 `exam_practice` Qs (`8+8` ×4, `8+8+8` ×8, `16+16+16` ×1; 35 models, 0 parens), 3 mocks (**2027 Spanish Armada**, **2028 Kenilworth Castle**, **2029 Burghley’s Almshouses**), 18 dossiers
- **Copy-Paste / Hygiene:** **Minor heading duplication** in `L13B2–B4` (e.g., `"2027 Site · July–Sept 1588: 2027 Specified Site: The Spanish Armada..."`). Zero prose defects.

| Lesson | Title | Words | Blocks (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Elizabeth I’s Background, Royal Court, Patronage & Key Ministers | 562w | `114, 112, 116, 106, 114` |
| L2 | KT 1.2: The Privy Council, Parliament & Local Government | 579w | `116, 118, 115, 116, 114` |
| L3 | KT 1.3: Difficulties of a Female Ruler: Marriage, Suitors & Propaganda | 599w | `127, 129, 122, 109, 112` |
| L4 | KT 1.4: Factional Rivalry, Essex’s Rebellion (1601) & Late Elizabethan Rule | 573w | `113, 108, 114, 122, 116` |
| L5 | KT 2.1: A ‘Golden Age’ — Living Standards, Gentry & the Great Rebuilding | 607w | `113, 126, 119, 126, 123` |
| L6 | KT 2.2: Culture, Pastimes & the Elizabethan Theatre | 602w | `115, 128, 128, 110, 121` |
| L7 | KT 2.3: Poverty, Attitudes to the Poor & the 1601 Poor Law | 569w | `109, 125, 120, 110, 105` |
| L8 | KT 2.4: English Sailors: Hawkins, Drake, Raleigh & Global Trade | 554w | `99, 119, 119, 111, 106` |
| L9 | KT 3.1: Religious Matters: The Middle Way, Jesuits & Catholic Threat | 536w | `105, 107, 101, 110, 113` |
| L10 | KT 3.2: The Puritan Challenge: Grindal, Whitgift & Limits of Dissent | 516w | `104, 106, 102, 106, 98` |
| L11 | KT 3.3: Mary, Queen of Scots: Arrival, Plots, Walsingham & Execution | 577w | `110, 108, 135, 109, 115` |
| L12 | KT 3.4: Conflict with Spain & the Spanish Armada (1585–1588) | 533w | `102, 105, 115, 109, 102` |
| L13 | KT 4.1: Historic Environment Studio Hub — Armada, Kenilworth & Burghley’s Almshouses | 518w | `102, 104, 111, 105, 96` |

#### Past-Paper Stress Test Matrix (2018–2025 + 2026–2029 Specified Sites)
| Year / Q | Verified AQA Prompt / Site | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 / 2025 Q4 | *Hardwick Hall, Derbyshire* (Country House) | `L5B3` (119w: Great Rebuilding, symmetrical brick/limestone, chimneys, long galleries, Bess, Smythson, *"more glass than wall"*) | **AMBER (A2)** | **$0.00 TTS:** Add `High Great Chamber` & Shrewsbury wealth details inside `L5` source/model if teaching archive site |
| 2022 Q1–Q3 | Q1: London playhouses; Q2: William Cecil; Q3: Dutch Revolt → 1585 war | `L6B2–B3` (256w), `L1–L2`, `L12` (533w) | **GREEN** | `$0.00 TTS`: `Alva` / `Singeing the King’s beard` optional note in `L12` |
| 2022 Q4 (arch.) | *Lord Leycester Hospital, Warwick* | Archived site (`Burghley’s Almshouses` covers 2029 almshouses lens richly) | **GREEN** *(archived)* | — |
| 2023 Q1–Q3 | Q1: Essex’s rebellion; Q2: Voyages of discovery; Q3: Lives of poor | `L4` (573w), `L8` (554w), `L7` (569w) | **GREEN** | — |
| 2023 Q4 (arch.) | *Sheffield Manor Lodge* | **Absent from `L11` prose**; present in `SRC/EP/KI` | **AMBER (A1)** | **$0.00 TTS:** Archived 2023 site — already covered outside prose; zero TTS spend justified |
| 2024 Q1–Q3 | Q1: Late-reign authority; Q2: Gentry great houses; Q3: Catholic plots / Puritans | `L4` (573w), `L5` (607w), `L9–L11` (1,629w) | **GREEN** | — |
| 2024 Q4 (arch.) | *Americas & Drake’s circumnavigation, 1577–80* | `L8B3` (`Golden Hind`, 1577–80, Roanoke) | **AMBER (A3)** | **$0.00 TTS:** `Magellan` / `Frobisher` notes optional inside `L8` models |
| 2025 Q1–Q3 | Q1: Poverty (Slack 1984); Q2: Spanish Armada; Q3: Threats to Religious Settlement | `L7` (569w), `L12` (533w), `L9–L10` (1,052w) | **GREEN** | — |
| **2026 Q4 (HE)** | **The Globe Theatre** | `L6B2–B3` (256w: Shoreditch → Southwark 1599, groundlings, 3 tiers, cannons, heavens, boy actors) | **GREEN** | — |
| **2027 Q4 (HE)** | **The Spanish Armada (1588)** | `L12` (533w) + `L13B2` (104w: Dunkirk sandbanks, Baker’s race-built galleons, Calais, Gravelines) + Mock 1 Q4 | **GREEN** | Clean duplicated `"2027"` in `L13B2` heading |
| **2028 Q4 (HE)** | **Kenilworth Castle (Warwickshire)** | `L13B3` (111w: Dudley, Spicer, mere, Leicester’s Building, glass panes, July 1575 pageants) + Mock 2 Q4 | **GREEN** | Clean duplicated `"2028"` in `L13B3` heading |
| **2029 Q4 (HE)** | **Burghley’s Almshouses (Stamford)** | `L13B4` (105w: Welland/Great North Road, 1597, 12 bedesmen, blue livery, 2s 4d weekly) + Mock 3 Q4 | **GREEN** | Clean duplicated `"2029"` in `L13B4` heading |

---

## 5. Prioritised Remediation Roadmap (Awaiting User Sign-Off)

### Wave 1 — Immediate `$0.00 TTS` Patches (Zero Audio Spend)
1. **`aqa_migration_empires` (`RED` emergency bridge):** Add **EFTA (1960)** to `L16` `sources` + `exam_practice` (June 2023 Q1), verify **Virginia Crown takeover (1624)** inside `L6` WAGOLL (June 2024 Q3), add **Triangular Trade / Abolition** model link in `L5` (June 2019 Q2), **Jinnah / Winds of Change** in `L13` (June 2025 Q3), and expand unit `exam_practice` from `28` → `36+` items.
2. **`aqa_america_opportunity`:** Add **`12m` Q6** bullet essay to `L7`, enrich `L8` `sources`/`exam_practice` with **Japanese-American internment, War Production Board, Zoot Suit Riots, war bonds** (June 2024 Q6b2), `L6–L7` with **PWA / Townsend / Schechter**, `L9` with **Frank Sinatra** backlash context (June 2022 Q1–Q3), `L12` with **Gloria Steinem / Ms. Magazine**, and rebalance `2025 Q6` women’s liberation mock weight.
3. **`aqa_cold_war`:** Add **`Novikov Telegram (1946)`** (`L2`/`L3`), **`NPT (1968)` & `Ping-Pong Diplomacy (1971)`** (`L12`), plus the **3 missing `4m` Q1** lesson items.
4. **`aqa_power_people`:** Bridge **`Short/Long Parliament`**, **`William of Orange / constitutional monarchy`**, **`Habeas Corpus`**, **`Frances Trollope`**, and **`New Poor Law (1834)`** in `exam_practice` / `sources` immediately.
5. **`aqa_health_people`:** Bridge **`Fountains Abbey`**, **`1956 Clean Air Act` / `statins`**, **`King Cholera` / `Leech`**, and **`De Humani Corporis Fabrica`** (`L5`).
6. **`aqa_germany`, `aqa_conflict_ww1`, `aqa_conflict_interwar`, `aqa_norman_england`, `aqa_elizabethan_england`:** Light `$0.00` metadata/source polish (`L13B2–B4` duplicate year prefixes in `aqa_elizabethan_england`, `Two-Power Standard` / `Scarborough` in `aqa_conflict_ww1`, `unanimity/Geneva Protocol` in `aqa_conflict_interwar`, `Scholtz-Klink` / `George Grosz` / pre-1939 non-Jewish targets in `aqa_germany`).

### Wave 2 — Targeted Delta Studio TTS Refreshes (Highest ROI Prose Fixes)
- **Tier A — Small Surgical Fixes (5 blocks total across 3 units — tiny TTS cost):**
  1. `aqa_power_people`: **`L11B1` & `L11B5`** (remove literal `"protest and change: campaigning groups and their methods and impact"` raw spec-paste!).
  2. `aqa_health_people`: **`L9B4`** (fix `"opposition to Lister"` repeat + fold in **Ignaz Semmelweis**); optional **`L11B3`** (86w cholera).
  3. `aqa_norman_england`: **`L13B2`** (fix *"the **2027** Battle of Hastings (14 October 1066)"* typo); optional **`L12B3`** (91w) & **`L13B5`** (90w).
- **Tier B — Unit-Wide Depth & `[X.Y]` Upgrades (2 RED units — major quality lift):**
  4. **`aqa_migration_empires` (`80` blocks):** Expand `6,432w` (`80w/B`) → `~8,800–9,200w` (`110–115w/B`), add `[X.Y]` paragraph indexing across all 80 blocks, and permanently fold **`Virginia 1624`**, **`EFTA 1960`**, **`Triangular Trade / Abolition` (`L5`)**, **`Palatines / 1656 / Cable Street` (`L8`)**, **`Jinnah / Winds of Change` (`L13`)**.
  5. **`aqa_conflict_asia` (`60` blocks):** Expand `4,301w` (`72w/B`) → `~6,600–7,000w` (`110–117w/B`), add `[X.Y]` paragraph indexing across all 60 blocks, and permanently fold **`Case-Church Amendment` (`L11`)**, **`Phoenix Programme` (`L9`)**, **`Living Room War / Jackson State / Cronkite` (`L10`)**, **`Khe Sanh / Giap` (`L8`)**, **`Ping-Pong / Détente` (`L9`)**, **`hearts and minds` (`L12`)**, and fuller Korean War depth (`L1–L4`).
- **Tier C — Optional Single-Lesson Depth Polish:**
  - `aqa_america_opportunity L8B5` (Japanese-American internment / WPB) + `L12B3` (93w)
  - `aqa_cold_war L7B3–B4` (Space Race 87w/92w + `Laika`) + `L5B2` (93w)
  - `aqa_conflict_ww1 L7B3` (85w), `L10B2` (89w), `L5B5` (89w)

### Mandatory Execution Gates (Whenever Wave 2 Is Approved)
For every unit edited in Wave 2, run in strict Step 7 order before calling `sync_unit_studio_media.mjs`:
1. `node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --strict`
2. `node scripts/audit_exam_question_spec_lock.cjs <unit_id> --strict`
3. `node scripts/audit_model_calibration.cjs <unit_id> --strict`
4. `node scripts/audit_donow_grounding.cjs`
5. `node scripts/audit_readability.cjs <unit_id> --strict`

Then close all 6 freshness surfaces (`concept_widget` `prose_hash`, `public/data/stage_answers/<unit>.json`, 5-ring mindmaps, data mirrors + `build_database.cjs`, detached 28p textbooks if affected, and `sync:audio:r2` / `sync:pdfs:r2`) until `node scripts/verify_unit_freshness.cjs <unit_id>` reports **100% FRESH**.

---

> **Read-Only Audit Complete — Stopped Pending Sign-Off.** No curriculum, audio, PDF, or script files have been modified. Please confirm whether you would like to authorise **Wave 1 (`$0.00 TTS`)**, **Wave 2 Tier A (5 surgical blocks)**, and/or **Wave 2 Tier B (`aqa_migration_empires` + `aqa_conflict_asia` full depth expansion)**.

---

## 6. Post-Remediation Closeout (24 December 2026)

> **Status: ✅ ALL WAVES EXECUTED, SYNCED & VERIFIED** — Wave 1 (`$0.00 TTS` across all 11 units), Wave 2 Tier A (7 surgical prose blocks across 3 units), and Wave 2 Tier B (full 2-paragraph `[X.Y]` prose expansion across `aqa_migration_empires` 80 blocks & `aqa_conflict_asia` 60 blocks) are complete, verified **`100% FRESH`** across all 11 units, synced to Cloudflare R2, and passing all sanitization, security, and production build gates.

### 6.1 Before → After Dashboard (All 11 Live AQA 8145 Units)

| Unit (`Option`) | L / B | Words (`Before → After`) | Avg / B | Min–Max B (`<95w`) | `[X.Y]` Tags | Exam Qs (`EP`) | RED Gaps | Key Remediations Completed |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| [`aqa_germany`](file:///c:/Projects/the-history-revision-hub/data/aqa_germany.json) (`1A/B`) | 12 / 60 | `7,091w` → **`7,091w`** | `118.2w` | `101–149w` (`0`) | `60/60` | `51` | **0** | Wave 1 (`$0.00`): `George Grosz`/`Metropolis`, `Scholtz-Klink`, pre-1939 non-Jewish targets, `Volksgerichtshof`/block wardens |
| [`aqa_america_opportunity`](file:///c:/Projects/the-history-revision-hub/data/aqa_america_opportunity.json) (`1A/D`) | 12 / 60 | `6,870w` → **`6,870w`** | `114.5w` | `93–138w` (`1`) | `60/60` | `48` → **`49`** | **0** | Wave 1 (`$0.00`): added `L7 Q6 12m` essay, `PWA`/`Townsend`/`Schechter`, WWII `WPB`/`war bonds`/`EO 9066`/`Zoot Suit Riots`, `Sinatra`, `Gloria Steinem` |
| [`aqa_conflict_ww1`](file:///c:/Projects/the-history-revision-hub/data/aqa_conflict_ww1.json) (`1B/A`) | 12 / 60 | `6,178w` → **`6,178w`** | `103.0w` | `85–120w` (`7`) | `60/60` | `36` | **0** | Wave 1 (`$0.00`): `Dual Alliance 1879`, `Two-Power Standard`, `Pétain`/`Beaumont-Hamel`, `Scarborough Raid 1914` |
| [`aqa_conflict_interwar`](file:///c:/Projects/the-history-revision-hub/data/aqa_conflict_interwar.json) (`1B/B`) | 12 / 60 | `7,227w` → **`7,227w`** | `120.5w` | `96–135w` (`0`) | `60/60` | `36` | **0** | Wave 1 (`$0.00`): `Orlando`/`Treaty of London`, unanimity/no army/`Geneva Protocol 1924`, `Wal Wal 1934` |
| [`aqa_cold_war`](file:///c:/Projects/the-history-revision-hub/data/aqa_cold_war.json) (`1B/C`) | 12 / 60 | `6,400w` → **`6,400w`** | `106.7w` | `87–129w` (`4`) | `60/60` | `33` → **`36`** | **0** | Wave 1 (`$0.00`): added 3 `4m Q1` bridges (`L5–L7`), `Novikov Telegram`, `Rákosi`/`Kádár`, `NPT 1968`/`Ping-Pong Diplomacy 1971` |
| [`aqa_conflict_asia`](file:///c:/Projects/the-history-revision-hub/data/aqa_conflict_asia.json) (`1B/D`) | 12 / 60 | `4,301w` → **`6,144w`** | `72w` → **`102.4w`** | `100–107w` (**`0`**) | `0/60` → **`60/60`** | `36` | `2` → **0** | **Wave 2 Tier B (`60` TTS):** full 2-para `[X.Y]` expansion incl. `Case-Church Amendment`, `Phoenix Programme`, `Living Room War`/`Jackson State`/`Fulbright`, `Khe Sanh`/`Hue`/`Giap`, `Ping-Pong`/`détente`, `hearts and minds`; 28p + 3×12p textbooks recompiled (`0px` overflow) |
| [`aqa_health_people`](file:///c:/Projects/the-history-revision-hub/data/aqa_health_people.json) (`2A/A`) | 16 / 80 | `8,417w` → **`8,422w`** | `105.3w` | `91–116w` (`5`) | `80/80` | `34` | **0** | Wave 1 + **Wave 2 Tier A (`2` TTS):** fixed `L9B4` duplicate `"Lister"` + added `Ignaz Semmelweis`, lifted `L11B3` (`86w → 103w`), aligned `L9 Q14` quiz answer grounding, updated mindmap & re-stamped `L9.S5`/`L11.S5` `prose_hash`; 4×12p textbooks recompiled (`0px` overflow) |
| [`aqa_power_people`](file:///c:/Projects/the-history-revision-hub/data/aqa_power_people.json) (`2A/B`) | 16 / 80 | `8,681w` → **`8,680w`** | `108.5w` | `87–129w` (`9`) | `80/80` | `44` | **0** | Wave 1 + **Wave 2 Tier A (`2` TTS):** removed literal raw spec-paste from `L11B1` & `L11B5`, bridged `habeas corpus`, `Short/Long Parliament`, `William of Orange`, `Frances Trollope`/`New Poor Law`, re-stamped `L11.S5` `prose_hash`; 4×12p textbooks recompiled (`0px` overflow) |
| [`aqa_migration_empires`](file:///c:/Projects/the-history-revision-hub/data/aqa_migration_empires.json) (`2A/C`) | 16 / 80 | `6,432w` → **`8,190w`** | `80w` → **`102.4w`** | `100–108w` (**`0`**) | `0/80` → **`80/80`** | `28` → **`36`** | `2` → **0** | **Wave 1 + Wave 2 Tier B (`80` TTS):** full 2-para `[X.Y]` expansion incl. `Virginia 1624`, `EFTA 1960`, triangular trade/abolition, `1656`/`1709 Palatines`, `Charles Gordon`, `Cable Street 1936`, `Jinnah`/`Winds of Change`, `freedom of movement`; +8 calibrated Qs; 4×12p textbooks recompiled (`0px` overflow) |
| [`aqa_norman_england`](file:///c:/Projects/the-history-revision-hub/data/aqa_norman_england.json) (`2B/A`) | 13 / 65 | `7,076w` → **`7,094w`** | `109.1w` | `96–138w` (**`0`**) | `65/65` | `39` | **0** | Wave 1 + **Wave 2 Tier A (`3` TTS):** fixed `L13B2` `"2027 Battle of Hastings"` typo, lifted `L12B3` (`91w → 101w`, `scriptorium`/`infirmary`) & `L13B5` (`90w → 99w`), updated mindmap; 28p + 3×12p textbooks recompiled (`0px` overflow) |
| [`aqa_elizabethan_england`](file:///c:/Projects/the-history-revision-hub/data/aqa_elizabethan_england.json) (`2B/C`) | 13 / 65 | `7,325w` → **`7,325w`** | `112.7w` | `96–135w` (`0`) | `65/65` | `35` | **0** | Wave 1 (`$0.00`): cleaned duplicated year prefixes in `L13B2–B4` headings + added `High Great Chamber`, `Magellan`/`Frobisher`, `Alva`/`Singeing the King’s beard` |

*(Word counts include inline `<span class="para-ref">[X.Y]</span>` paragraph-reference markers to match the baseline Section 1 measurement methodology consistently.)*

### 6.2 Final Verification, Audio/PDF Delivery & Build Gates

| Gate / Sync | Result |
|---|---|
| **Delta Studio TTS Synthesized** | **`147` clips** (`7` Tier A + `60` `aqa_conflict_asia` + `80` `aqa_migration_empires`) — all acoustic timings synced |
| **Detached Textbooks Recompiled** | `aqa_power_people` (4×12p), `aqa_health_people` (4×12p), `aqa_norman_england` (28p + 3×12p), `aqa_migration_empires` (4×12p), `aqa_conflict_asia` (28p + 3×12p) — **`0px` overflow**, PNG-inspected |
| **Pre-TTS 5-Gate Order** | `audit_gcse_spec_word_lock --strict --include-mindmap`, `audit_exam_question_spec_lock --strict`, `audit_model_calibration --strict`, `audit_donow_grounding.cjs`, `audit_readability --strict`, `audit_narrative_question_answerability --strict` — **ALL PASS** |
| **Visual Organiser `prose_hash` & Quiz Grounding** | Re-stamped `31` `post_stage_5` `prose_hash` values using `fullLessonHash` (`aqa_conflict_asia` 12, `aqa_health_people` 2, `aqa_migration_empires` 16, `aqa_power_people` 1); aligned `aqa_health_people` `L9 Q14` answer to verbatim `L9B4` prose |
| **Unit Freshness (`verify_unit_freshness.cjs`)** | **`100% FRESH` across all 11/11 AQA units** (`0` stale artifacts across `public/data/`, `database.json`, `public/database.json`, sidecars, Visual Story Sheets, and Master Textbook PDFs) |
| **Cloudflare R2 Audio Sync (`npm run sync:audio:r2`)** | **`177` uploaded (34.8 MB), `1,418` skipped, `0` failed** |
| **Cloudflare R2 PDF Sync (`npm run sync:pdfs:r2`)** | **`49` uploaded (88.2 MB), `509` skipped, `0` failed** |
| **Sanitization (`verify_sanitization.cjs`)** | **`20,110` files inspected, `0` issues** |
| **Security & Privacy (`npm run audit:security`)** | **100% PASS** (staff gate, 9/9 API tests, privacy/UK GDPR, historian attribution) |
| **Production Build (`npm run build`)** | **PASS** (`22.13s`, `13,538` files, `0` files ≥ 25 MiB, `1,052` sitemap URLs) |

> **All 11 AQA 8145 units now carry `0` RED gaps, `100%` `[X.Y]` paragraph indexing, `100%` freshness parity, and live R2 audio/PDF syncs.** *(Optional future Wave 2 Tier C polish remains available for single-lesson `<95w` lifts in `aqa_america_opportunity`, `aqa_cold_war`, and `aqa_conflict_ww1` if desired.)*


---

## 7. Option C Re-Audit & Closeout (30 December 2026)

> **Status: ✅ OPTION C COMPLETE — `0` RED, `0` `<95w` w/ref ACROSS ALL 11/11 AQA 8145 UNITS, `11/11` STEM-LOCK PASS, `27` DELTA STUDIO TTS CLIPS SYNCED TO R2**
>
> Executed inside isolated Git worktree `worktree/aqa-8145-option-c` (`base b048eee76`) so parallel board audits never collided.

### 7.1 Option A `$0.00 TTS` Fixes Applied
- **`aqa_conflict_ww1` `L2 Q2` [12m]:** Removed clunky `"causes and nature of"` double-noun wording from `question`; recompiled Pupil Workbook + Mark Scheme (`14/14` parity).
- **`aqa_migration_empires` `L9 Q1` [8m] & `L5 Source A`:** Removed `"causes and nature of"` + tidied `"an historian"` → `"a historian"` across both `stem` and `question`; replaced `"stone bastions"` → `"stone walls"` across 6 fields in `L5 Source A` (`audit_readability.cjs --strict` now exits `0`); recompiled 4 Era Workbooks + Mark Schemes (`7/7` parity).
- **`aqa_elizabethan_england` `L13 Q1–Q3`:** Stripped redundant `"Q4 (2027/2028/2029). "` prefix from Historic Environment prompts; recompiled 32p Pupil Workbook + 30p Mark Scheme (`5/5` parity).
- **`aqa_germany` `L12 Source D` + Mind Map:** Added **Kreisau Circle** alongside General Ludwig Beck and Claus von Stauffenberg (plus mind-map pill mirrored to `public/data/mindmaps/`).
- **`aqa_power_people` `L15 Source A`, `L2 Source A` + Mind Map:** Added explicit **Samuel Commission (1926)** and **`habeas corpus`** continuity links (plus mind-map pills including **Long Parliament** and **1689 Bill of Rights & William of Orange**).

### 7.2 Option C 27-Block AMBER Prose Lift & Live Word Counts

| Unit (`Option`) | L / B | Words w/ref (`Avg / B`, `Min–Max`) | `<95w` w/ref | Clean Words (`<95w`) | Delta TTS Clips |
|---|---:|---:|---:|---:|---:|
| `aqa_germany` (`1A/B`) | 12 / 60 | `7,091w` (`118.2w`, `101–149w`) | **0** | `6,971w` (`0`) | 0 |
| `aqa_america_opportunity` (`1A/D`) | 12 / 60 | `6,876w` (`114.6w`, `99–138w`) | **0** | `6,756w` (`0`) | **2** (`L8B5`, `L12B3` · realtime) |
| `aqa_conflict_ww1` (`1B/A`) | 12 / 60 | `6,315w` (`105.3w`, `95–120w`) | **0** | `6,195w` (`6`) | **7** (`L1B5, L2B4, L4B3, L5B5, L7B3, L10B2, L11B4` · Batch 50%) |
| `aqa_conflict_interwar` (`1B/B`) | 12 / 60 | `7,227w` (`120.5w`, `96–135w`) | **0** | `7,107w` (`1`) | 0 |
| `aqa_cold_war` (`1B/C`) | 12 / 60 | `6,481w` (`108.0w`, `95–129w`) | **0** | `6,361w` (`3`) | **4** (`L3B5, L5B2, L7B3, L7B4` · Batch 50%) |
| `aqa_conflict_asia` (`1B/D`) | 12 / 60 | `6,147w` (`102.5w`, `98–107w`) | **0** | `6,027w` (`0`) | 0 |
| `aqa_health_people` (`2A/A`) | 16 / 80 | `8,496w` (`106.2w`, `97–116w`) | **0** | `8,336w` (`0`) | **5** (`L5B1, L6B5, L8B2, L8B4, L12B3` · Batch 50%) |
| `aqa_power_people` (`2A/B`) | 16 / 80 | `8,801w` (`110.0w`, `95–129w`) | **0** | `8,641w` (`2`) | **9** (`L6B4/5, L7B2/4, L8B3/4, L10B2/5, L14B5` · Batch 50%) |
| `aqa_migration_empires` (`2A/C`) | 16 / 80 | `8,190w` (`102.4w`, `100–108w`) | **0** | `8,030w` (`0`) | 0 |
| `aqa_elizabethan_england` (`2B/C`) | 13 / 65 | `7,328w` (`112.7w`, `96–135w`) | **0** | `7,198w` (`1`) | 0 |
| `aqa_norman_england` (`2B/A`) | 13 / 65 | `7,097w` (`109.2w`, `96–138w`) | **0** | `6,967w` (`3`) | 0 |

*(Also folded `War Production Board`, `war bonds`, `EO 9066` Japanese-American internment & `Zoot Suit Riots` into `aqa_america_opportunity L8B5`; `Laika (1957)` & `NASA (1958)` into `aqa_cold_war L7B4`; `Two-Power Standard` & `Beaumont-Hamel` into `aqa_conflict_ww1`; `Hooke/Micrographia`, `free dispensaries/Bedlam`, `1853 Compulsory Vaccination Act` & `Disraeli/Gladstone` into `aqa_health_people`; `Long Parliament`, `1689 Bill of Rights / William of Orange / constitutional monarchy`, `Olive Branch Petition` & `2010 Equality Act` into `aqa_power_people`; aligned `aqa_cold_war L7 Q14` and `aqa_health_people L6 Q18` quiz answers to updated prose.)*

### 7.3 Final Gates, Textbooks, Workbooks & R2 Sync
- **Pre-TTS & Freshness Gates:** `audit_gcse_spec_word_lock --strict --include-mindmap` (**8/8 PASS**), `audit_exam_question_spec_lock --strict --stem-strict` (**11/11 AQA PASS**), `audit_model_calibration --strict` (**8/8 PASS**), `audit_donow_grounding.cjs` (**PASS**), `audit_narrative_question_answerability --strict` (**8/8 PASS**), `audit_narrative_craft` (**8/8 PASS**), `audit_unit_hygiene` (**8/8 PASS**), `verify_unit_freshness.cjs` (**11/11 FRESH**). *(Pre-existing proper-noun false positive `"The Knights of Labor"` in `aqa_america_opportunity` quiz L3 Q4 intentionally untouched.)*
- **Textbooks & Workbooks Recompiled (`0px` overflow, PNG-inspected):** 28p + 3×12p Master/Era Textbooks for `aqa_america_opportunity`, `aqa_cold_war`, `aqa_conflict_ww1`, plus 4-Era Textbooks for `aqa_health_people` & `aqa_power_people`; Pupil Workbooks + Mark Schemes for `aqa_conflict_ww1`, `aqa_migration_empires`, and `aqa_elizabethan_england` (`100%` workbook-app question parity).
- **Cloudflare R2 Audio Sync (`npm run sync:audio:r2`):** **`117` uploaded (7.7 MB), `794` skipped, `0` failed**.
- **Cloudflare R2 PDF Sync (`npm run sync:pdfs:r2`):** **`124` uploaded (174.4 MB), `6` skipped, `0` failed**.
