# Cambridge IGCSE (0470/0977) & Pearson Edexcel International GCSE (4HI1) — Past-Paper & Specification Depth Audit

> **Audit Scope & Lock:** Strictly **READ-ONLY** audit across all **11 live IGCSE History units** on HistoryStep (`5 × Cambridge 0470/0977` + `6 × Pearson Edexcel 4HI1`). All 11 units hold live Studio audio on Cloudflare R2 (`230–254` manifest entries each), pass `scripts/audit_gcse_spec_word_lock.cjs --strict` with **0 Narrative KT gaps | 0 Infographic KT gaps**, and hold `4` mocks, `11–18` Key Individual dossiers, and `36` lesson `exam_practice` items each. Zero files under `data/`, `public/data/`, `units/`, `src/`, `public/audio/`, or `public/pdfs/` were edited, and zero TTS was run. Every finding below isolates **genuine exam-answerability gaps, option-code/syllabus mismatches, factual/copy-paste glitches, or structural duplication** — never cosmetic Flesch-Kincaid tweaks.

**Audit Date:** 23 December 2026  
**Baseline Commit:** `d5ebbb9d3`  
**Past-Paper Corpus:** Real **2018–2025** Cambridge `0470/0977` (Paper 1 `4m/6m/10m`, Paper 2 `40m` Document Questions, post-2024 Paper 4 `15m + 25m`) and Pearson Edexcel `4HI1` (Paper 1 `6m` Impression / `8m` Two Effects / `16m` Essay; Paper 2 Sec A `6m` Features / `8m` Cross-Reference / `16m` Interpretation; Paper 2 Sec B `6m` Two Ways Similar/Different / `8m` Two Causes / `16m` Essay).

---

## 1. Executive Dashboard — All 11 Live IGCSE Units Ranked

Ranked from most exam-ready (`#1`) to highest remediation priority (`#11`):

| Rank | Unit (`Option`) | Board & Paper | L / B / Words | Avg L / B | Min–Max B (`<95w` / `<80w`) | Spec Lock (`0470`/`4HI1`) | P4 / Tariff | KI / Mocks / EQ | RED | AMBER | Status | Primary Fix Route |
|---:|---|---|---:|---:|---:|---|---|---:|---:|---:|---|---|
| **1** | [`cie_germany`](file:///c:/Projects/the-history-revision-hub/data/cie_germany.json) (`Depth B`) | CIE `0470/0977` | 12 / 60 / 5,300w | 442w / 88w | 70–106w (`50` / `9`) | 165 clauses • **0 gaps** | **Yes** (`4×15m + 4×25m`)* | 18 / 4 / 36 | **0** *(+1 factual err)* | **5** | **AMBER** | 1-block TTS fix (`L4 B2` SA 1921 leader) + `$0.00` `15m` mock models + `Schacht` |
| **2** | [`cie_russia`](file:///c:/Projects/the-history-revision-hub/data/cie_russia.json) (`Depth C`) | CIE `0470/0977` | 12 / 60 / 5,501w | 458w / 92w | 65–104w (`40` / `4`) | 140 clauses • **0 gaps** | **No** (`0` P4) | 16 / 4 / 36 | **1** *(tariff)* | **5** | **AMBER** | **`$0.00 TTS`** add Paper 4 `15m/25m` suite + optional term enrichments |
| **3** | [`igcse_edexcel_cold_war`](file:///c:/Projects/the-history-revision-hub/data/igcse_edexcel_cold_war.json) (`Opt 6`) | Edexcel `4HI1/01` | 12 / 60 / 5,873w | 489w / 98w | 54–115w (`14` / `5`) | 35 clauses • **0 gaps** | `6/8/16m` OK | 18 / 4 / 36 | **1** | **3** | **AMBER** | Delta TTS: `L6` *Peaceful Coexistence* + de-dup `L1/L2` & `L11/L12` + 20 headings |
| **4** | [`igcse_edexcel_germany`](file:///c:/Projects/the-history-revision-hub/data/igcse_edexcel_germany.json) (`Opt 3`) | Edexcel `4HI1/01` | 12 / 60 / 5,321w | 443w / 89w | 70–106w (`50` / `8`) | 44 clauses • **0 gaps** | `6/8/16m` OK | 18 / 4 / 36 | **1** | **4** | **AMBER** | `$0.00 TTS` bridge Sec 5 *Occupied Territories* now; prose expand + `Schacht` later |
| **5** | [`cie_20c_core`](file:///c:/Projects/the-history-revision-hub/data/cie_20c_core.json) (`Opt B`) | CIE `0470/0977` | 12 / 60 / 5,083w | 424w / 85w | 68–105w (`54` / `13`) | 108 clauses • **0 gaps** | P1 + P2 (`7/9/10m`) | 18 / 4 / 36 | **2** *(+1 logic err)* | **6** | **RED** | Urgent 1-block fix (`L8 B2` *Stalin/Moscow*) + `Upper Silesia`/`Locarno`/`Dawes`/treaties |
| **6** | [`igcse_edexcel_medicine`](file:///c:/Projects/the-history-revision-hub/data/igcse_edexcel_medicine.json) (`Opt B2`) | Edexcel `4HI1/02` | 12 / 60 / 5,860w† | 488w / 98w | 75–117w (`25` / `2`) | 32 clauses • **0 gaps** | `6/8/16m` OK | 18 / 4 / 36 | **2** *(+typo/heading)* | **3** | **RED** | Fix `L1 B4` typo + `L2 B5` *Seacole* + de-dup `L1/L5`, `L4/L6` to add WWII *McIndoe*/plasma |
| **7** | [`cie_ww1`](file:///c:/Projects/the-history-revision-hub/data/cie_ww1.json) (`Depth A`) | CIE `0470/0977` | 12 / 60 / 4,449w | 371w / 74w | 65–89w (**`60`** / **`50`**) | 124 clauses • **0 gaps** | **No** (`0` P4) | 12 / 4 / 36 | **2** *(+3 syntax)* | **5** | **RED** | `$0.00 TTS` Paper 4 `15m/25m` + bulk-deepen `<80w` blocks + fix 3 fragments |
| **8** | [`cie_usa`](file:///c:/Projects/the-history-revision-hub/data/cie_usa.json) (`Depth D`) | CIE `0470/0977` | 12 / 60 / 4,213w | 351w / 70w | 59–88w (**`60`** / **`52`**) | 139 clauses • **0 gaps** | **No** (`0` P4) | 11 / 4 / 36 | **2** *(+2 glitches)* | **4** | **RED** | `$0.00 TTS` Paper 4 `15m/25m` + prose depth (`Townsend`/`FDIC`/`FERA`/`HOLC`/`Garvey`) |
| **9** | [`igcse_edexcel_ussr`](file:///c:/Projects/the-history-revision-hub/data/igcse_edexcel_ussr.json) (`Opt 5`) | Edexcel `4HI1/01` | 12 / 60 / 4,890w | 408w / 82w | **54**–107w (`49` / `24`) | 36 clauses • **0 gaps** | `6/8/16m` OK | 18 / 4 / 36 | **2** *(+dup L1/L2)* | **4** | **RED** | De-dup `L1/L2`, fix 30 `1924–1953:` headings, deepen `L9 B4–5` & `L10–12` (`54–67w`) |
| **10** | [`igcse_edexcel_usa`](file:///c:/Projects/the-history-revision-hub/data/igcse_edexcel_usa.json) (**`Opt A4` → `A3`!**) | Edexcel `4HI1/02` | 12 / 60 / 4,234w | 353w / 71w | 59–93w (**`60`** / **`51`**) | 34 clauses • **0 gaps** | `6/8/16m` OK | 18 / 4 / 36 | **1** *(+wrong code)* | **3** | **RED** | Fix **`A4`→`A3`** across 4 files + de-dup `L11/L12` + fix 2 glitches + thicken `<80w` |
| **11** | [`igcse_edexcel_ww1`](file:///c:/Projects/the-history-revision-hub/data/igcse_edexcel_ww1.json) (`Opt A1`) | Edexcel `4HI1/02` | 12 / 60 / 5,145w | 429w / 86w | 66–114w (`42` / `28`) | 26 clauses • **0 gaps** | `6/8/16m` OK | 18 / 4 / 36 | **1** *(huge KT4 miss!)* | **3** | **RED** | **Add missing `Gallipoli (1915)` (KT4!)** + fix 6 scrambled date headings `L8–L12` |

*\*`cie_germany` has `4×15m + 4×25m` in `lesson.exam_practice`, while `mock_exam_bank_cie_germany.js` holds `10m` and `25m` only (`0×15m` mock models).*  
*†`igcse_edexcel_medicine` total includes ~1,000w+ of repeated teaching across `L1 ↔ L5`, `L4 ↔ L6`, `L6 B4 ↔ L12 B1`, and `L8 ↔ L12 B3`.*

### 6 Systemic Cross-Unit Findings (Read First!)
1. **Option-Code Mislabel (`igcse_edexcel_usa`):** `Opt A4` is *The Vietnam Conflict, 1945–75* in Pearson Edexcel `4HI1/02`. *The USA, 1918–41* is **`Option A3`**. All 4 metadata surfaces currently display `4HI1/02 Opt A4` (and `subtitle` adds `(2027–2029)`): [`spec_unit_registry.json`](file:///c:/Projects/the-history-revision-hub/data/specifications/spec_unit_registry.json), [`edexcel_4hi1_usa.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/edexcel_4hi1_usa.json), [`igcse_edexcel_usa.json`](file:///c:/Projects/the-history-revision-hub/data/igcse_edexcel_usa.json), and [`mock_exam_bank_igcse_edexcel_usa.js`](file:///c:/Projects/the-history-revision-hub/src/engine/mock_exam_bank_igcse_edexcel_usa.js).
2. **Half of Official Key Topic 4 Missing (`igcse_edexcel_ww1`):** Pearson `4HI1/02 Opt A1` **Key Topic 4 is *"The war at sea and Gallipoli"***. `igcse_edexcel_ww1` has **zero mentions** of `Gallipoli`, `Dardanelles`, `Anzac`, or `Mustafa Kemal` across all 60 blocks — ironically omitted when cloning from `cie_ww1` (which *does* teach Gallipoli in `L5 B1–B2`).
3. **Post-2024 Cambridge Paper 4 (`15m + 25m`) Tariff Gap:** Under the updated **2024–2026 Cambridge `0470` syllabus**, Paper 4 (`40 marks`, `1 hr`, `30%` of total IGCSE) switched to **`Part (a) 15m Write an account` + `Part (b) 25m Discuss`**. Only `cie_germany` includes `15m/25m` prompts in `lesson.exam_practice` (and only `25m` in its mock bank). **`cie_ww1`, `cie_russia`, and `cie_usa` have `0` Paper 4 questions anywhere** — purely `$0.00 TTS` remediation.
4. **Heavy Cross-Unit Verbatim Cloning Propagates Thinness & Bugs:**
   - `cie_usa` ↔ `igcse_edexcel_usa`: **59/60 identical blocks** (propagates `L1 B2` *"slashed income tax cuts"*, `L1 B3` *"ministers"*, and `60/60 <95w` thinness).
   - `cie_germany` ↔ `igcse_edexcel_germany`: **56/60 identical blocks** (though `igcse_edexcel_germany` patched `L4 B2` SA leadership and `L9 B1` *"League of German Girls"* — fixes not back-ported to `cie_germany`).
   - `cie_ww1` ↔ `igcse_edexcel_ww1`: **35/60 identical blocks** (propagates `L8 B1` fragment, `L11 B3` broken syntax, and `<80w` thinness).
   - `cie_russia` ↔ `igcse_edexcel_ussr`: **15/60 identical blocks**.
5. **Chronic Block Thinness vs. Edexcel `1HI0` GCSE Benchmark:** Compare IGCSE averages (`70–98w/B`, **`466/660 = 70.6%` of all IGCSE blocks `<95w`**) against Edexcel `1HI0` Paper 2 (`100–121w/B`, only `16/420 = 3.8% <95w`). `cie_usa`, `igcse_edexcel_usa`, and `cie_ww1` have **`100%` of blocks `<95w`** (`50–52/60 <80w`).
6. **Print Companion Status:** All 11 units currently contain `source_bibliography.pdf` only inside `public/pdfs/<unit>/` (no detached 28p Master Textbooks or Retrieval Companions compiled yet — so surgical prose updates carry **low print blast radius**!).

---

## 2. Exam-Board Format & Post-2024 Syllabus Check

### Cambridge IGCSE History (`0470` / `0977`, 2024–2026 Cycle)
- **Paper 1 (Structured Questions, 2 hrs, 60m, 40%):** Answer 2 Core Option B questions + 1 Depth Study question; each structured **(a) 4m** (*Describe/What were...*), **(b) 6m** (*Explain why...*), **(c) 10m** (*How far do you agree...?*).
- **Paper 2 (Document Questions, 1 hr 45m, 40m, 30%):** Prescribed Option B Core topic rotates each series:
  - **2024:** May/Jun = *KQ5 Containment*; Oct/Nov = *KQ4 Cold War Blame*
  - **2025:** May/Jun = *KQ2 League of Nations*; Oct/Nov = *KQ3 Hitler's Foreign Policy / 1939*
  - **2026:** May/Jun = *KQ1 Treaty of Versailles*; Oct/Nov = *KQ5 Containment*
- **Paper 4 (Alternative to Coursework, 1 hr, 40m, 30%):** **Updated for 2024–2026** — 1 Depth Study question split into **(a) 15m** (*"Write an account of..."*, AO1 narrative/sequence) + **(b) 25m** (*"Discuss the extent/importance/significance..."*, AO2 balanced evaluation & judgment).
- **2024–2026 Option B Syllabus Streamlining:** Former **KQ7 (*"Why did events in the Gulf matter, c.1970–2000?"*) was REMOVED**. `cie_20c_core` correctly has **6 Topics / 12 Lessons**. Note that KQ1 was also renamed from *"Were the peace treaties of 1919–23 fair?"* to *"Was the Treaty of Versailles fair?"* (though 2018–2023 past papers still test *Saint-Germain, Neuilly, Trianon, Sèvres, Lausanne*).

### Pearson Edexcel International GCSE History (`4HI1`, 2018–2025 Series)
> *Note: Unlike domestic UK GCSE `1HI0` (which split Paper 2 Q1a/Q1b in June 2025), **International GCSE `4HI1` retained its established format across June 2024 and June 2025.** Official option codes checked against Pearson's handbook:*
- **Paper 1 (`4HI1/01` & `01R`, 1 hr 30m, 60m, 50%):** 2 Depth Studies × 30m each → **(a) 6m** *What impression does the author give...?* (AO4), **(b) 8m** *Explain two effects of...* (AO1/AO2), **(c) 16m** *How far do you agree...?* (AO1/AO2). All 3 hub Paper 1 codes match officially: `Opt 3` (*Germany 1918–45*), `Opt 5` (*USSR 1924–53*), `Opt 6` (*Superpower Relations 1943–72*).
- **Paper 2 (`4HI1/02` & `02R`, 1 hr 30m, 60m, 50%):**
  - **Section A (Historical Investigation, 30m):** **(a) 6m** *Describe two features of...* (AO1), **(b) 8m** *How far does Source A support Source B...?* (AO3 cross-reference), **(c) 16m** *Extract C interpretation + Sources A–B + own knowledge* (AO3/AO4). Official codes: `A1` (*WWI 1905–18* ✅), **`A3` (*USA 1918–41* — MISLABELLED `A4` on hub! ❌)**; `A4` is *Vietnam Conflict 1945–75*.
  - **Section B (Breadth Study in Change, 30m):** **(a) 6m** *Explain two ways in which X was similar/different from Y* (AO1/AO2), **(b) 8m** *Explain two causes/consequences of...* (AO1/AO2), **(c) 16m** *How far do you agree...?* (AO1/AO2). Official code: `B2` (*Changes in medicine c1848–c1948* ✅).

---

## 3. Grading Rubric & Zero-TTS Patch Targets

- **RED (Missing Stimulus / Unanswerable):** A real 2018–2025 past-paper prompt, stimulus bullet, or official syllabus sub-topic is absent from `lesson.narrative_blocks`, OR a major tariff (`15m+25m`) is completely missing.
- **AMBER (Thin / Crowded):** A standalone major past-paper topic is compressed into `<95w` (`<80w` severe), duplicated across lessons, or missing a secondary named entity needed for top-band marks.
- **GREEN (Exam-Ready):** Chronological, named-entity, and causal detail inside `narrative_blocks` supports full top-band marks independently.

### Zero-TTS (`$0.00`) Patch Targets (All 11 Units)
Every unit uses `data/<unit>.json` (`lesson.exam_practice`, `lesson.sources`, root `key_individuals`, root `mock_exams`) + its dedicated bank `src/engine/mock_exam_bank_<unit>.js`.

---

## 4. Unit-by-Unit Audit Breakdown

---

### 4.1 `cie_20c_core` — Option B (`0470/0977`)
- **Spec file:** [`cie_0470_20c_core.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/cie_0470_20c_core.json) (6 sections / 12 topics / 108 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **5,083w** (avg **424w/L**, **85w/B**, range `68–105w`, **`54 <95w`**, **`13 <80w`**)
- **Tariffs / Assets:** `4m:12, 6m:11, 7m:3, 9m:2, 10m:8` (`36` lesson Qs); `mock_exam_bank_cie_20c_core.js` (`7m:3, 9m:2, 10m:7`); `18` dossiers; `4` mocks; **230 R2 audio entries**.
- **2024–2026 Check:** Correctly omits retired KQ7 (*Gulf c.1970–2000*).

#### Lesson Word-Count Profile
| L | Lesson Title | Words | `B1–B5` |
|---|---|---:|---|
| L1 | KT 1.1: Paris Peace Conference & Terms of Versailles (1919) | 471w | `105, 91, 98, 86, 91` |
| L2 | KT 1.2: Impact on Germany to 1923 & Fairness | 446w | `87, 83, 96, 87, 93` |
| L3 | KT 2.1: League Organisation, 1920s & Humanitarian | 456w | `97, 86, 89, 85, 99` |
| L4 | KT 2.2: Great Depression, Manchuria & Abyssinia | 441w | `84, 88, 91, 91, 87` |
| L5 | KT 3.1: Hitler's Aims, Rearmament, Rhineland & Anschluss | 414w | `85, 89, 80, 80, 80` |
| L6 | KT 3.2: Appeasement, Munich, Nazi–Soviet Pact & War | 406w | `79, 86, 74, 89, 78` |
| L7 | KT 4.1: Wartime Conferences & Soviet Eastern Europe | 397w | `84, 83, 79, 81, 70` |
| L8 | KT 4.2: US Containment, Berlin Blockade & Blame | 398w | `86, 78, 82, 81, 71` |
| L9 | KT 5.1: US Containment: Korea & Cuba | 417w | `86, 88, 90, 85, 68` |
| L10 | KT 5.2: American Involvement in Vietnam | 407w | `82, 81, 85, 84, 75` |
| L11 | KT 6.1: Hungary, Berlin Wall & Czechoslovakia | 436w | `94, 99, 78, 85, 80` |
| L12 | KT 6.2: Solidarity & Collapse of Soviet Control | 394w | `88, 73, 80, 77, 76` |

#### Critical Prose Defect Discovered
> [!WARNING]
> **`L8 B2` (`KT 4.2`, Berlin Blockade):** *"When Britain, France, and the USA merged their German zones and introduced a new currency—the Deutschmark—in June 1948, **Stalin reacted furiously without asking Moscow**."* — Literal logic corruption (**Stalin *is* Moscow!** Likely garbled from *"Western Allies introduced the Deutschmark without asking Moscow"*).

#### Past-Paper Stress Test Matrix (2018–2025)
| Topic / Paper / Year | Real 0470 Prompt Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| KQ1 P1/P2 (Jun 26) | Versailles terms, Big Three aims & compromises, fairness (*Brest-Litovsk*, *Keynes*, *Diktat*) | `L1 B1–B5`, `L2 B4–B5` (651w) | **GREEN** | — |
| **KQ1 P1 (2018–23)** | **Other 1919–23 peace treaties (`Saint-Germain`, `Neuilly`, `Trianon`, `Sèvres`, `Lausanne`)** | **0 mentions** across all 60 blocks | **RED (R1)** | **`$0.00 TTS`** note in `L1`/`L2` for 2018–23 archive papers; confirm if optional 1-block note desired *(narrowed in 2024–26)* |
| **KQ2 P1/P2 (Jun 25)** | **1920s peacekeeping (`Upper Silesia` 1921) & 1920s recovery diplomacy (`Dawes`, `Young`, `Locarno`, `Kellogg-Briand`)** | `Vilna`, `Aaland`, `Corfu`, `Bulgaria` present (`L3 B2–B4`); **`Upper Silesia`, `Dawes`, `Young`, `Locarno`, `Kellogg-Briand` all 0 mentions!** | **RED (R2)** | **Delta TTS (`L3 B2`/`B4`)** + `$0.00` source/tip bridge (`Jun 2025` Paper 2 League topic!) |
| KQ2 P1/P2 (Jun 25) | Manchuria (`Mukden`, `Lytton`, `Matsuoka`) & Abyssinia (`Adowa`, `Suez`, `Hoare-Laval`, `Haile Selassie`) | `L4 B2–B5` (357w) | **GREEN** | Minor note: no `Stresa Front` mention |
| KQ3 P1/P2 (Nov 25) | **World Disarmament Conference (1932–33)** | 1 clause only (`L5 B2`: *"quit the League's Disarmament Conference"*) | **AMBER (A1)** | `$0.00 TTS` tip/source in `L4`/`L5` or 2-sentence delta |
| KQ3 P1/P2 (Nov 25) | Hitler aims, Saar, Rhineland, Anschluss, Munich, Nazi–Soviet Pact, Poland | `L5–L6` (`820w`, `6` blocks `<81w`) | **GREEN** *(thin)* | No `Pact of Steel`, minimal `Beneš`/`Skoda` context (**A6**) |
| KQ4 P1/P2 (Nov 24) | Tehran/Yalta/Potsdam (`Lublin` vs `London Poles`), Iron Curtain, Marshall Plan, Berlin Blockade | `L7–L8` (`795w`): **missing `Lublin Poles`/`London Poles`**, **`L8 B2` glitch!** | **AMBER (A2)** | **Fix `L8 B2` glitch (delta TTS)** + add `Lublin`/`London Poles` |
| KQ5 P1/P2 (Jun 24/26) | Korea (`Inchon`, `Yalu`, `MacArthur`), Cuba (`Bay of Pigs`, `Arkhipov`, `Turkey`), Vietnam (`Domino`, `Tet`, `My Lai`, `Kent State`, `Vietnamisation`) | `L9–L10` (`824w`); `L9 B5` only `68w`, `L10 B5` `75w` | **AMBER (A4)** | Deepen `L9 B5` / `L10 B5` on next refresh |
| KQ6 P1 (2019–24) | Hungary 1956, Berlin Wall 1961, Prague Spring 1968, Solidarity & 1989 | `L11–L12` (`830w`): **missing `Rákosi`, `Kádár`, `Ulbricht`, `Husák` exact text**, `L12 B2` `73w` | **AMBER (A3)** | `$0.00 TTS` add named leaders to `L11` `exam_practice`/sources |
| Universal density | `54/60` blocks `<95w` (`13 <80w`) | Lowest: `L9 B5 (68w)`, `L7 B5 (70w)`, `L8 B5 (71w)`, `L12 B2 (73w)` | **AMBER (A5)** | Future depth pass (`95–120w/B`) |

---

### 4.2 `cie_ww1` — Depth Study A (`0470/0977`)
- **Spec file:** [`cie_0470_ww1.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/cie_0470_ww1.json) (4 sections / 12 topics / 124 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **4,449w** (avg **371w/L**, **74w/B**, range `65–89w`, **`60/60 <95w`**, **`50/60 <80w`**)
- **Tariffs / Assets:** `4m:12, 6m:12, 10m:12` (**`0` Paper 4 `15m/25m`!**); `mock_exam_bank_cie_ww1.js` (`10m:12` only); `12` dossiers; `4` mocks; **230 R2 audio entries**.

#### Lesson Word-Count Profile
`L1: 384w` (`72,76,68,79,89`) | `L2: 388w` (`80,82,77,76,73`) | `L3: 380w` (`80,71,77,76,76`) | `L4: 371w` (`80,78,69,74,70`) | `L5: 388w` (`84,75,74,75,80`) | `L6: 368w` (`81,84,67,65,71`) | `L7: 375w` (`74,73,74,70,84`) | `L8: 371w` (`77,78,72,70,74`) | `L9: 353w` (`70,65,70,70,78`) | `L10: 352w` (`78,66,70,71,67`) | `L11: 357w` (`74,66,69,70,78`) | `L12: 362w` (`70,74,69,75,74`).

#### Prose Syntax Glitches Discovered
1. **`L8 B1`:** *"Because generals claimed first share of meat and flour for front-line trenches, causing severe civilian hunger across ordinary German towns."* (incomplete fragment — cloned into `igcse_edexcel_ww1` `L9 B1`!).
2. **`L11 B3`:** *"Total German exhausted supplies and elite losses fatally drained momentum during the Spring Offensive by July 1918."* (broken syntax — cloned into `igcse_edexcel_ww1` `L11 B3`!).
3. **`L10 B3`:** *"The telegram came urging Mexico to attack the United States..."* (clunky splice).

#### Past-Paper Stress Test Matrix (2018–2025)
| Focus / Paper | Real 0470 Prompt Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| **Paper 4 Tariff** | **Post-2024 `15m Write an account` + `25m Discuss`** | **`0` Paper 4 prompts** in `exam_practice` & mock bank | **RED (R1)** | **`$0.00 TTS`** add `15m+25m` prompts/models matching `cie_germany` |
| **Other Fronts** | **Gallipoli `Suvla Bay`, Mesopotamia `Kut`, Italian Front `Caporetto`, Jutland admirals `Scheer`/`Jellicoe`** | All 5 absent; `French mutinies` 4 words only (`L3 B5`) | **RED (R2)** | Delta TTS in `L4–L6` + `$0.00` Layer 3 bridge |
| Western Front (`L1–L3`) | Schlieffen, Liège, Mons, Marne, trench life, gas/tanks, Verdun/Falkenhayn, Somme/Haig, Passchendaele | Present but **all `68–89w/B`** (`380–388w/L`) | **AMBER (A1/A4)** | Deepen for 15m/25m Paper 4 essays |
| Middle East (`L5 B3`) | Arab Revolt, T. E. Lawrence, Faisal, Jerusalem, Damascus | Single `74w` block sharing lesson with Gallipoli, Colonies & Empire troops | **AMBER (A2)** | `$0.00 TTS` expand `L5` Source C/model + optional delta TTS |
| Jutland (`L6 B2`) | Tactical draw vs strategic control | `84w`, lacks `Jellicoe`/`Beatty`/`Scheer` & `Dogger Bank` | **AMBER (A3)** | Add admirals on delta refresh |
| Home Front & 1918 (`L7–L12`) | DORA, rationing, Turnip Winter, Conscientious Objectors, US entry, Hundred Days, Kiel, Armistice | All `<79w/B`; `propaganda` missing in `L9 B1` body; `stab-in-the-back` unnamed in `L12 B5` | **AMBER (A5)** | Future depth pass (`+25–40w/B` across unit) |

---

### 4.3 `cie_germany` — Depth Study B (`0470/0977`)
- **Spec file:** [`cie_0470_germany.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/cie_0470_germany.json) (4 sections / 12 topics / 165 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **5,300w** (avg **442w/L**, **88w/B**, range `70–106w`, `50 <95w`, `9 <80w`)
- **Tariffs / Assets:** `4m:12, 6m:8, 10m:8, 15m:4, 25m:4` (**best CIE Paper 4 alignment!**); `mock_exam_bank_cie_germany.js` (`10m:8, 25m:4` — missing `15m` models); `18` dossiers; `4` mocks; **230 R2 audio entries**.

#### Factual Error Discovered
> [!WARNING]
> **`L4 B2` (`KT 2.1`, SA Formation):** *"In 1921, Hitler organised the SA (Sturmabteilung, or Brownshirts), **led by Ernst Röhm**."* — **FACTUALLY INCORRECT.** Johann Ulrich Klintzsch led the SA in 1921–23 and Hermann Göring led it during the 1923 Munich Putsch; Röhm only became SA Chief of Staff (`Stabschef`) in **January 1931**. *(Note: `igcse_edexcel_germany` `L4 B2` was already patched accurately and can be copied verbatim!)*

#### Past-Paper Stress Test Matrix (2018–2025)
| Focus / Paper | Real 0470 Prompt Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| Weimar 1918–29 (`L1–L3`) | Kiel, Ebert, Art. 48, PR, Spartacists, Kapp, Ruhr, hyperinflation, Stresemann, Dawes/Young, Locarno, culture | Strong (`440–460w/L`); missing `Scheidemann` (`L1 B2`) | **GREEN** *(minor A2)* | Back-port `Scheidemann` / `Kahr` / `Lossow` later |
| Nazi Rise 1919–34 (`L4–L6`) | DAP/25-Point, Munich Putsch, Mein Kampf, Bamberg, Depression, Goebbels, Brüning/Papen/Schleicher, Fire, Enabling, Night of Long Knives | `1,365w`; **`L4 B2` factual SA error**, `Kahr`/`Lossow` omitted in `L4 B3` (`93w`) | **AMBER (A2)** | **1-block delta TTS (`L4 B2`)** mirroring `igcse_edexcel_germany` |
| Control & Terror (`L7–L9`) | SS, Gestapo, camps, People's Court, Churches, Goebbels, Nuremberg Laws, Kristallnacht, Final Solution, Edelweiss, Swing, White Rose, July Plot | `1,324w`; omits `Leni Riefenstahl`, `Red Orchestra` | **GREEN** *(minor A4)* | `$0.00 TTS` mention in dossiers/sources |
| **Economy & Work (`L11`)** | **How successful were Nazi economic policies (`Schacht`, `New Plan`, `Mefo bills`, `autarky`, `Four-Year Plan`)?** | **`Schacht`, `New Plan`, `Mefo bills`, `autarky` all missing!** Only 1 sentence on Göring's Four-Year Plan | **AMBER (A3)** | `$0.00 TTS` add 10m/25m essay evidence + delta TTS `L11 B2/B4` |
| Paper 4 `15m` Bank | `15m Write an account` mock benchmarks | `exam_practice` has `4×15m`, **mock bank has `0×15m`** | **AMBER (A1)** | **`$0.00 TTS`** add `4×15m` models to `mock_exam_bank_cie_germany.js` |
| Youth/Women/WWII (`L10, L12`) | HJ, BDM (*League of German Maidens*), schools, women, rationing, Speer, bombing, collapse | `L10 B5` `70w`, `L12 B1–B2` `79w, 78w`; no `Lebensborn`/`Marlene Dietrich` | **AMBER (A4/A5)** | Future depth pass |

---

### 4.4 `cie_russia` — Depth Study C (`0470/0977`)
- **Spec file:** [`cie_0470_russia.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/cie_0470_russia.json) (4 sections / 12 topics / 140 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **5,501w** (avg **458w/L**, **92w/B**, range `65–104w`, `40 <95w`, **`4 <80w`** — **best CIE prose quality!**)
- **Tariffs / Assets:** `4m:12, 6m:12, 10m:12` (**`0` Paper 4 `15m/25m`!**); `mock_exam_bank_cie_russia.js` (`10m:12` only); `16` dossiers; `4` mocks; **230 R2 audio entries**.
- **Hygiene:** Zero copy-paste defects, zero broken syntax, zero duplicate sentences!

#### Past-Paper Stress Test Matrix (2018–2025)
| Focus / Paper | Real 0470 Prompt Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| **Paper 4 Tariff** | **Post-2024 `15m Write an account` + `25m Discuss`** | **`0` Paper 4 prompts** in `exam_practice` & mock bank | **RED (R1)** | **`$0.00 TTS`** add `15m+25m` prompts/models |
| Tsarist Russia & 1917 (`L1–L3`) | Autocracy, peasants, workers, SRs/SDs, 1905, Dumas, Stolypin, Lena, WWI, Rasputin, March 1917 | `1,416w`! Missing exact labels **`"Russo-Japanese War"`** (`L2 B1` writes *"war against Japan"*) & **`"Pale of Settlement"`** (`L1 B4`) | **GREEN** *(minor A1)* | `$0.00` terminology lock / optional delta |
| Bolshevik Consolidation (`L4–L6`) | Dual Power, April Theses, Kornilov, Oct/Nov 1917, Cheka, Constituent Assembly, Brest-Litovsk, Civil War, War Communism, Kronstadt, NEP | `1,414w`! Missing **`"Scissors Crisis"`** (`L6 B5`) | **GREEN** *(minor A1)* | Optional note in `L6` `exam_practice` |
| Stalin's Rise (`L7`) | Testament, funeral, General Secretary, Socialism in One Country, Trotsky/Zinoviev/Kamenev/Bukharin | `443w` (clean & accurate) | **GREEN** | — |
| Purges & Cult (`L8–L9`) | Kirov, Show Trials, Red Army purge, Yezhov, Gulag, Socialist Realism, Pioneers, Church, 1936 Constitution | `875w`; omits **`Yagoda`**, **`Ryutin`**, **`Pavlik Morozov`**, **`Short Course`**; `L8 B2` `78w`, `L9 B2` `79w` | **AMBER (A3/A4/A5)** | `$0.00 TTS` mention in dossiers/sources |
| Collectivisation, FYPs & Life (`L10–L12`) | Grain crisis, dekulakisation, kolkhoz, Holodomor, Gosplan, Magnitogorsk, Belomor, Stakhanov, Metro, passports, Great Retreat, Koreans | `1,353w`; omits **`sovkhoz`**, **`MTS` acronym**, **`"Dizzy with Success"`** *(in Source B only!)*; `L12 B5` `65w` | **AMBER (A2/A5)** | `$0.00 TTS` highlight `Dizzy with Success` & `sovkhoz`/`MTS` |

---

### 4.5 `cie_usa` — Depth Study D (`0470/0977`)
- **Spec file:** [`cie_0470_usa.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/cie_0470_usa.json) (4 sections / 12 topics / 139 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **4,213w** (**THINNEST OF ALL 11!** avg **351w/L**, **70w/B**, range `59–88w`, **`60/60 <95w`**, **`52/60 <80w`**)
- **Tariffs / Assets:** `4m:12, 6m:12, 10m:12` (**`0` Paper 4 `15m/25m`!**); `mock_exam_bank_cie_usa.js` (`10m:12` only); `11` dossiers; `4` mocks; **230 R2 audio entries**.
- **Clone Notice:** **59/60 blocks verbatim-cloned** with `igcse_edexcel_usa`.

#### Prose Glitches Discovered (Cloned into `igcse_edexcel_usa`)
1. **`L1 B2`:** *"They **slashed income tax cuts** so wealthy owners invested more money..."* — nonsensical phrasing (intended *"slashed income tax"* or *"passed income tax cuts"*).
2. **`L1 B3`:** *"...because owners trusted **ministers** would not raise taxes..."* — UK parliamentary term leak (US uses *officials / Congress*).

#### Past-Paper Stress Test Matrix (2018–2025)
| Focus / Paper | Real 0470 Prompt Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| **Paper 4 Tariff** | **Post-2024 `15m Write an account` + `25m Discuss`** | **`0` Paper 4 prompts** anywhere | **RED (R1)** | **`$0.00 TTS`** add `15m+25m` suite |
| **Named New Deal / 1920s Gaps** | **Dr Francis `Townsend`, `Glass-Steagall / FDIC`, `FERA`, `HOLC`, `NYA`, `Birth of a Nation` (KKK revival), `Harlem Renaissance`, `NAACP`, `Marcus Garvey / UNIA`, `Mary McLeod Bethune`** | **ALL 10 absent from `narrative_blocks`!** *(`Mary McLeod Bethune` appears only in `L12` Source B; `Townsend` exists in `igcse_edexcel_usa` L12 B4 only!)* | **RED (R2)** | Delta TTS (pair with `igcse_edexcel_usa`!) + `$0.00` bridge |
| Boom, Ford, Farmers (`L1–L3`) | War boost, tariffs, hire purchase, Model T, assembly line, farmers, coal/textiles | `995w` total (`312–360w/L`); **2 glitches in `L1 B2–B3`** | **AMBER (A1)** | Deepen + fix `L1 B2–B3` |
| Society & Prohibition (`L4–L6`) | Jazz, talkies, flappers, Volstead, bootleggers, speakeasies, Capone, Red Scare, Sacco/Vanzetti, quotas, KKK, Scopes | `1,007w` (`313–359w/L`); omits `WCTU`, `Eliot Ness`, `D. C. Stephenson`, `Margaret Sanger` | **AMBER (A2/A3)** | Deepen for Paper 4 essays |
| Crash, Hoover & New Deal (`L7–L12`) | Margin buying, Black Tue, Dust Bowl, Okies, Bonus Army, AAA/CCC/NRA/PWA/TVA/WPA/Wagner/Social Security, Long, Coughlin, Schechter, court-packing | `2,211w` (`349–390w/L`); omits `Steinbeck`, `Townsend`, `FDIC`, `FERA`, `HOLC` | **AMBER (A4)** | Deepen alongside R2 fixes |

---

### 4.6 `igcse_edexcel_germany` — Option 3 (`4HI1/01`)
- **Spec file:** [`edexcel_4hi1_germany.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/edexcel_4hi1_germany.json) (5 sections / 44 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **5,321w** (avg **443w/L**, **89w/B**, range `70–106w`, `50 <95w`, `8 <80w`)
- **Tariffs / Assets:** `6m:12, 8m:12, 16m:12` (`36` Qs); `mock_exam_bank_igcse_edexcel_germany.js` (`16m:12`); `18` dossiers; `4` mocks; **230 R2 audio entries**.
- **Strength vs `cie_germany`:** `L4 B2` **accurately names Klintzsch (1921) & Göring (1923)** and dates Röhm's leadership to 1931; `L9 B1` uses **`League of German Girls (BDM)`**.

#### Past-Paper Stress Test Matrix (2019–2025)
| Section / Paper | Real 4HI1/01 Opt 3 Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| Sec 1–2 (`L1–L3`) | Kiel, Versailles, Spartacists, Kapp, Ruhr, hyperinflation, Stresemann, Dawes/Young, Locarno, culture | `1,351w` (`78–95w/B`) | **GREEN** | — |
| Sec 3 (`L4–L5`) | DAP/25-Point, Munich Putsch, Depression, propaganda, Papen/Schleicher, Jan 1933 | `900w` (`80–97w/B`), SA fixed | **GREEN** | — |
| Sec 4 (`L6–L10`) | Reichstag Fire, Enabling, Night of Long Knives, Police State, Churches, Jews, Youth, Women, Workers | `2,200w`; **`Schacht`, `New Plan`, `Mefo bills`, `autarky` absent** (`L10 B2`); `Riefenstahl`, `Reich Chamber`, `Law for Protection of German Blood` absent | **AMBER (A1/A2)** | `$0.00 TTS` essay models + optional `L10` delta |
| **Sec 5 (`L11–L12`)** | **"Germany and the *occupied territories* during the Second World War"** (`General Government`, occupation policy, collaboration, resistance, Final Solution placement) | `L12 B3` mentions *"across occupied territories"* in **1 clause** + forced labour + 1 sentence Final Solution! *(Ghettos/Einsatzgruppen/Wannsee sit in **`L8 B5` under KT 4.3 `1933–39`**, mis-keyed out of Section 5!)* | **RED (R1)** | **`$0.00 TTS`** cross-link `L8 B5` in `L12` `exam_practice`/sources; delta TTS expand `L12` occupied Europe (`General Government`, France/Poland/USSR) |

---

### 4.7 `igcse_edexcel_ussr` — Option 5 (`4HI1/01`)
- **Spec file:** [`edexcel_4hi1_ussr.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/edexcel_4hi1_ussr.json) (5 sections / 36 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **4,890w** (avg **408w/L**, **82w/B**, range **`54–107w`**, **`49 <95w`**, **`24 <80w`**)
- **Tariffs / Assets:** `6m:12, 8m:12, 16m:12` (`36` Qs); `mock_exam_bank_igcse_edexcel_ussr.js` (`16m:12`); `18` dossiers; `4` mocks; **230 R2 audio entries**.

#### Critical Structural & Hygiene Defects
> [!WARNING]
> 1. **Duplicate Lessons (`L1` ↔ `L2`):** `L1` (`KT 1.1: Lenin's Death, Testament & Rival Leaders`, **443w**) and `L2` (`KT 1.2: Stalin's Victory Over His Rivals`, **495w**) teach the **exact same 1924–29 leadership struggle twice** (`938w` = **19.2%** of the course!), starving Section 5 (`1941–53`) down to **`54–67w/B` stubs** (`L10: 324w`, `L11: 314w`, `L12: 312w`).
> 2. **30/60 Generic Block Headings:** Every block in `L2, L4, L6, L7, L8, L9` opens with **`1924–1953:`** instead of real dates/sub-periods.

#### Past-Paper Stress Test Matrix (2019–2025)
| Section / Paper | Real 4HI1/01 Opt 5 Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| Sec 1 (`L1–L2`) | Stalin vs Trotsky/Zinoviev/Kamenev/Bukharin (`two effects`, `16m`) | Duplicated (`938w`) — factually strong | **GREEN** *(redundant!)* | Merge/repurpose `L1` or `L2` if future structural pass approved |
| Sec 2 (`L3–L4`) | Collectivisation, kulaks, famine, Gosplan, FYPs, Stakhanovites | `924w`; omits **`sovkhoz`**, **`MTS` acronym**, **`"Dizzy with Success"`** *(in Source B only!)* | **AMBER (A1)** | `$0.00 TTS` surface Source B in `exam_practice` |
| Sec 3 (`L5–L6`) | Kirov, Show Trials, Purges, NKVD, Gulags, Cult, 1936 Constitution | `886w`; omits **`Yagoda`** | **AMBER (A2)** | `$0.00 TTS` add `Yagoda` note |
| **Sec 4 (`L7–L9`)** | **Towns/countryside, education, women, religion, *ethnic minorities*** | `L7: 392w`, `L8: 441w`, **`L9 B4–B5: 54w + 54w stubs!`** (`1936 Family Code` exact title & `Hujum` missing from prose) | **RED (R2)** | Delta TTS thicken `L9 B4–B5` + `L7 B3` (`71w`) |
| **Sec 5 (`L10–L12`)** | **German invasion, Leningrad, Stalingrad, Total War, reconstruction, post-war terror (`Order No. 227`, `Operation Bagration`, wartime deportations, `Mingrelian Affair`)** | **`L10: 324w`, `L11: 314w`, `L12: 312w` (`54–67w/B`!)**; **`Order No. 227` is in `L11` Source B only (absent from prose!)**; `Bagration`, `Chechens/Crimean Tatars/Volga Germans`, `Mingrelian` all absent; `Tehran`/`Potsdam` sources feel miscast on `L10`/`L11` | **RED (R1)** | **Delta TTS priority:** expand `L10–L12` to `~95–110w/B` (adding `Order No. 227`, wartime deportations, `Bagration`, `Beria` power, `Mingrelian`) |

---

### 4.8 `igcse_edexcel_cold_war` — Option 6 (`4HI1/01`)
- **Spec file:** [`edexcel_4hi1_cold_war.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/edexcel_4hi1_cold_war.json) (5 sections / 35 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **5,873w** (**richest Edexcel unit!** avg **489w/L**, **98w/B**, range `54–115w`, `14 <95w`, `5 <80w`)
- **Tariffs / Assets:** `6m:12, 8m:12, 16m:12` (`36` Qs); `mock_exam_bank_igcse_edexcel_cold_war.js` (`16m:12`); `18` dossiers; `4` mocks; **230 R2 audio entries**.
- **Boundary Discipline:** Correctly excludes post-1972 `Helsinki Accords (1975)`. ✅

#### Structural & Hygiene Defects
1. **20/60 Generic Block Headings:** `L1, L7, L8, L9` all use **`1943–1972:`** on every block heading.
2. **Two Heavy Lesson Overlaps + Repeated Stems:** `L1` (`KT 1.1`) ↔ `L2` (`KT 1.2`) both teach Yalta, Potsdam, and Atomic Bombs; `L11` (`KT 5.1`) ↔ `L12` (`KT 5.2`) both teach Détente, Ostpolitik, Nixon-China, and SALT 1 — repeating `"west german chancellor willy brandt launched ostpolitik"` (`L11 B4` & `L12 B3`) and `"nixon and brezhnev signed salt 1"` (`L12 B2` & `L12 B5`), while creating stubs at `L11 B1–B2` (`66w, 54w`) and `L12 B3–B5` (`56w, 61w, 61w`).

#### Past-Paper Stress Test Matrix (2019–2025)
| Section / Paper | Real 4HI1/01 Opt 6 Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| Sec 1 (`L1–L2`) | Ideology, Tehran, Yalta, Potsdam, atom bomb | `1,053w` (duplicated but rich) | **GREEN** | Fix `L1` `1943–1972:` headings |
| Sec 2 (`L3–L5`) | Satellite states, Iron Curtain, Truman, Marshall, Cominform/Comecon, Berlin Blockade, NATO | `1,545w` — **missing `Novikov Telegram`** (`L4 B1`) | **AMBER (A1)** | `$0.00 TTS` add `Novikov` in `L4` Source/model |
| **Sec 3 (`L6–L7`)** | **Khrushchev's `peaceful coexistence`, `Geneva 1955`, `Austrian State Treaty`, Eisenhower/Dulles `New Look`/`Massive Retaliation`, Arms Race, Warsaw Pact, Hungary 1956** | **`L6` is titled *"Nuclear Arms Race, Khrushchev & Peaceful Coexistence"*, yet `"peaceful coexistence"` NEVER appears in `L6`!** 2 blocks (`B4–B5`) spent on *Apollo 11 / Space Race* instead! `L7` Hungary is superb (`505w`) | **RED (R1)** | **Delta TTS (`L6 B4–B5`):** replace 1 Space Race block with Khrushchev, `Secret Speech`, `Geneva 1955`, `Austrian State Treaty` & `peaceful coexistence` + `Eisenhower/Dulles` |
| Sec 4 (`L8–L10`) | Berlin Ultimatum/U-2/Vienna/Wall, Cuba, Prague Spring & Brezhnev Doctrine | `1,522w` — outstanding depth! | **GREEN** | Fix `1943–1972:` headings in `L8–L9` |
| Sec 5 (`L11–L12`) | Hotline, Test Ban, NPT, Détente, Ostpolitik, China, SALT 1 | `787w`; `L11 B1–2` (`66,54w`) & `L12 B3–5` (`56,61,61w`) thin stubs due to overlap | **AMBER (A2)** | Consolidate stubs on future refresh |

---

### 4.9 `igcse_edexcel_ww1` — Option A1 (`4HI1/02`)
- **Spec file:** [`edexcel_4hi1_ww1.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/edexcel_4hi1_ww1.json) (5 sections / 26 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **5,145w** (avg **429w/L**, **86w/B**, range `66–114w`, **`42 <95w`**, **`28 <80w`**)
- **Tariffs / Assets:** `6m:12, 8m:12, 16m:12` (`36` Qs); `mock_exam_bank_igcse_edexcel_ww1.js` (`16m:12`); `18` dossiers; `4` mocks; **254 R2 audio entries**.

#### Critical Content & Heading Defects
> [!CAUTION]
> **1. Entire Official Key Topic 4 Half Missing — `GALLIPOLI (1915)`!**  
> Pearson `4HI1/02 Opt A1` **Key Topic 4** is *"The war at sea and **Gallipoli**"*. **`igcse_edexcel_ww1` contains `0` mentions of `Gallipoli`, `Dardanelles`, `Anzac`, `Suvla`, or `Mustafa Kemal` across all 60 blocks** — even though sibling unit `cie_ww1` already contains written blocks on Gallipoli (`L5 B1–B2`).
>
> **2. Six Scrambled Block-Heading Dates in `L8–L12`!**
> - `L8 B3`: **`"Feb 1917: German U-Boats & Sinking of the Lusitania"`** → *Lusitania* sank **May 1915**!
> - `L9 B3`: **`"Jan 1918: Coal Shortages"`** → general 1916–18 shortages.
> - `L10 B1`: **`"Mar 1917: Consequences of the Bolshevik Revolution"`** → Bolshevik Revolution was **Nov 1917**!
> - `L11 B3`: **`"8 Aug 1918: Exhausted Supplies"`** → happened **July 1918** (`8 Aug` was Amiens in `B4`).
> - `L12 B3`: **`"4–8 Nov 1918: Abdication of Kaiser Wilhelm II"`** → **9 Nov 1918**!
> - `L12 B4`: **`"9 Nov 1918: Armistice Signed at Compiègne"`** → **11 Nov 1918**!
>
> **3. Cloned Syntax Glitches from `cie_ww1`:** `L9 B1` fragment (*"Because generals claimed..."*), `L11 B3` (*"Total German exhausted supplies"*).

#### Past-Paper Stress Test Matrix (2019–2025)
| Section / Paper | Real 4HI1/02 Opt A1 Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| Sec 1–2 (`L1–L4`) | Alliances, Weltpolitik, naval race, Tangier, Agadir, Bosnia, Balkans, Sarajevo, July Crisis | `2,014w` (`90–114w/B`) — **excellent!** | **GREEN** | — |
| Sec 3 (`L5`) | Schlieffen, Liège, Mons, Marne, Race to Sea | `384w` (`68–89w/B`, thin clone) | **AMBER (A3)** | Deepen later |
| Sec 4 (`L6–L8`) | Trenches, weapons, Verdun, Somme, Passchendaele, Jutland, U-boats, convoys | `1,160w` (`71–84w/B`); **`L8 B3` wrong date heading** | **AMBER (A3)** | Fix `L8 B3` heading |
| **Sec 4 — Gallipoli** | **Gallipoli (1915): Dardanelles naval failure, Anzac Cove, Suvla Bay, Ottoman defence, evacuation** | **0/60 blocks! COMPLETELY ABSENT!** | **RED (R1)** | **URGENT Delta TTS:** insert Gallipoli (`L8` or split into dedicated spread reusing verified `cie_ww1` `L5 B1–B2` + `Suvla Bay`!) |
| Sec 5 (`L9–L12`) | German home front, Russia exit, US entry, Spring Offensive, Hundred Days, Kiel, Armistice | `1,587w`; **5 scrambled heading dates**, 2 cloned syntax bugs; omits `Tannenberg`/`Brusilov`/`Arab Revolt`/`DORA` | **AMBER (A1/A2/A3)** | Fix 5 heading dates + 2 syntax bugs (`$0.00` metadata? Headings need JSON + mirror sync) |

---

### 4.10 `igcse_edexcel_usa` — Official **Option A3** (Mislabelled **`Opt A4`**!) (`4HI1/02`)
- **Spec file:** [`edexcel_4hi1_usa.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/edexcel_4hi1_usa.json) (5 sections / 34 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **4,234w** (**2nd thinnest of all 11!** avg **353w/L**, **71w/B**, range `59–93w`, **`60/60 <95w`**, **`51/60 <80w`**)
- **Tariffs / Assets:** `6m:12, 8m:12, 16m:12` (`36` Qs); `mock_exam_bank_igcse_edexcel_usa.js` (`16m:12`); `18` dossiers; `4` mocks; **254 R2 audio entries**.
- **Clone Notice:** **59/60 blocks verbatim-cloned** with `cie_usa`.

> [!CAUTION]
> **Systemic Option-Code Error Across 4 Repo Files:** Labelled **`4HI1/02 Opt A4`** (which is officially *The Vietnam Conflict, 1945–75*) and `(2027–2029)` inside `spec_unit_registry.json`, `public/data/specifications/edexcel_4hi1_usa.json`, `data/igcse_edexcel_usa.json`, and `src/engine/mock_exam_bank_igcse_edexcel_usa.js`. Correct official code is **`4HI1/02 Opt A3` (*The USA, 1918–41*)**. *(Fixable at **`$0.00 TTS`**!)*

#### Prose & Structural Defects
1. **`L1 B2`** (cloned from `cie_usa`): *"They **slashed income tax cuts**"* → syntax glitch.
2. **`L1 B3`** (cloned from `cie_usa`): *"owners trusted **ministers**"* → UK term leak.
3. **Duplicate `L11 ↔ L12` Content:** `L11` (`KT 4.2`) and `L12` (`KT 5.1`) both teach WPA, Social Security, Wagner Act, and Flint sit-down strike — `L12 B1` even echoes `L11 B1` verbatim (*"Pushing further left in 1935..."*).

#### Past-Paper Stress Test Matrix (2019–2025)
| Series / Q | Real 4HI1/02 A3 Prompt | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| Jun 2019 / 2022 | Mass production, Ford, hire purchase, advertising | `L1–L2` (`683w`, `60–81w/B`), `L1 B2–B3` glitches | **AMBER (A1)** | Deepen + fix 2 glitches |
| Jun 2023 / Nov 2024 | Palmer Raids, Hoovervilles, Sacco & Vanzetti, Bonus Marchers | `L6 B1 (70w)`, `L8 B2 (81w)`, `L9 B4 (76w)` — all present but ultra-thin! | **AMBER (A1)** | Deepen for 16m Source/Interp essays |
| Nov 2023 / Jun 2024 | Prohibition, Scopes Monkey Trial, Father Coughlin, Townsend *(patched in `L12 B4`!)* | `L5 (313w)`, `L6 B5 (75w)`, `L12 B4 (93w)` — `Eliot Ness` / `Birth of a Nation` absent | **AMBER (A1/A2)** | Add `Birth of a Nation`, `Eliot Ness` |
| **Sec 4–5 (`L10–L12`)** | **Alphabet Agencies (`Glass-Steagall / FDIC`, `FERA`, `HOLC`, `NYA`), `1937 recession`, `Mary McLeod Bethune`** | **ALL 5 absent from prose** (*`Bethune` in Source B only*; `1937 recession` lacks 2m figure); `L11` & `L12` duplicate `WPA`/`SSA`/`Wagner`/`Flint` | **RED (R1)** | **De-dup `L11/L12`** + add `FDIC`, `FERA`, `HOLC`, `1937 recession` detail (sync with `cie_usa`!) |

---

### 4.11 `igcse_edexcel_medicine` — Option B2 (`4HI1/02`)
- **Spec file:** [`edexcel_4hi1_medicine.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/edexcel_4hi1_medicine.json) (5 sections / 32 word-lock clauses, **0 gaps**)
- **Structure:** 12L / 60B / **5,860w** *(inflated by ~1,000w+ internal duplication!)* (avg **488w/L**, **98w/B**, range `75–117w`, `25 <95w`, `2 <80w`)
- **Tariffs / Assets:** `6m:12, 8m:12, 16m:12` (`36` Qs); `mock_exam_bank_igcse_edexcel_medicine.js` (`16m:12`); `18` dossiers; `4` mocks; **230 R2 audio entries**.

#### Critical Prose, Heading & Duplication Defects
> [!WARNING]
> 1. **`L1 B4` Literal Duplicate-Name Typo:** *"Despite publishing dramatic survival numbers in The Lancet, **Lister met fierce opposition to Lister** across Britain."*
> 2. **`L2 B5` Heading-Body Mismatch:** Heading promises **`"1860–1890s: Professional Nurse Training and Mary Seacole"`**, yet **`Mary Seacole` appears `0` times in `L2 B5` (and `0` times across the whole unit!)**.
> 3. **Verbatim Cross-Lesson Duplicate Sentence:** `L1 B1` and `L5 B1` both contain *"Robert Liston could saw off a leg in under thirty seconds"*.
> 4. **Heavy Structural Duplication (~1,000w+):** `L1` ↔ `L5` (*Liston/Ether/Simpson/Chloroform/Lister/Aseptic*), `L4` ↔ `L6 B1–B3` (*Pasteur/Koch/Bastian/Tyndall*), `L6 B4` ↔ `L12 B1` (*Ehrlich/Salvarsan 606*), and `L8 B3–B5` ↔ `L12 B3` (*1911 NI/EMS/Beveridge*).
> 5. **Minor Scientific Accuracy Note:** `L12 B2` calls sulphonamides (*Prontosil*) *"opening the age of antibiotics"* — strictly synthetic **antibacterial/chemotherapeutic** drugs, distinct from true mould-derived antibiotics (penicillin).

#### Past-Paper Stress Test Matrix (2019–2025)
| Question Type / Real Past Paper | Real 4HI1/02 Opt B2 Focus | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 6m Compare: `1848` vs `1875` Public Health Acts | Voluntary vs compulsory, MOH, Chadwick, Disraeli, Bazalgette | `L3 B3–B4`, `L7 B1–B5` (rich!) | **GREEN** | — |
| 8m Causes: Slow progress 1848–60 | Miasma, spontaneous gen, laissez-faire, pre-1867 franchise | `L3 B2`, `L4 B1` (`L1 B2` Greener/clergy) | **GREEN** | — |
| 6m Compare: Disease ideas `1848` vs `1875` | Miasma/spontaneous gen vs Pasteur 1861 + Lister | `L4 B1–B3`, `L6 B1` | **GREEN** | — |
| **6m Compare: Surgery in WWI vs WWII!** *(real 4HI1/02 B2 paper!)* | **Gillies → `Archibald McIndoe` (`Guinea Pig Club`, saline baths, burns); WWI blood depots → WWII plasma/National Blood Transfusion Service; Penicillin D-Day** | **Penicillin (`L11 B4–B5`) present; ZERO `McIndoe` / `Guinea Pig Club` / WWII burns / WWII `plasma`/blood transfusion!** | **RED (R1)** | **Delta TTS:** free up duplicate `L5`/`L6` space to add full WWII surgery block (McIndoe, burns, plasma) + `$0.00` 6m model! |
| **Public Health, Women & 1919–48** | **`Mary Seacole` (promised in `L2 B5`!), `Ministry of Health (1919)`, `Addison Act` / interwar housing, `NHS Act 1946`, `Karl Landsteiner` (name omitted), `Marie Curie` (X-rays), `BCG`/whooping cough/tetanus** | **All 7 absent from `narrative_blocks`!** (`1901 blood groups` unnamed; `diphtheria` present, `BCG`/`tetanus` absent) | **RED (R2)** | **Delta TTS:** add `Seacole` to `L2 B5`, `Ministry of Health (1919)` + interwar housing + `NHS Act 1946` + `Landsteiner` + `Curie` |
| Nursing & Interwar Care (`L2, L12`) | `Sophia Jex-Blake`, `midwives`/`Health Visitors`, `L2` (`431w`, `85–87w/B`), `L11 B5` (`75w`), `L12 B5` (`79w`) | Thin / omitted | **AMBER (A2/A3)** | Fold into de-dup pass |

---

## 5. Recommended Sequenced Remediation Plan *(Awaiting User Sign-Off)*

> **Zero edits made yet.** Recommended phased order (highest exam-impact first, keeping delta TTS minimal via per-block SHA-256 hashing in `audio_hashes.json`):

1. **Wave 1 — Immediate `$0.00 TTS` Quick Wins (Zero Audio Cost):**
   - Fix **`igcse_edexcel_usa`** option code **`Opt A4` → `Opt A3`** across all 4 metadata/registry/mock files (and review `(2027–2029)` tag).
   - Add **post-2024 Cambridge Paper 4 (`15m + 25m`)** questions & mark-scheme models to **`cie_ww1`, `cie_russia`, `cie_usa`** (`exam_practice` + `mock_exam_bank_cie_*.js`), plus `4×15m` models to `mock_exam_bank_cie_germany.js`.
   - Fix **6 scrambled date headings** in `igcse_edexcel_ww1` `L8–L12` (`Lusitania`, `Bolshevik`, `Exhausted Supplies`, `Abdication`, `Armistice`) + **30/20 generic date prefixes** in `igcse_edexcel_ussr` & `igcse_edexcel_cold_war` (headings only; verify whether audio speaks headings before editing!).
   - Bridge remaining minor stimulus notes in `exam_practice` / `sources` / `key_individuals` (`Novikov`, `Lublin/London Poles`, `Schacht`, `Yagoda`, `Dizzy with Success`, `Bethune`, `Occupied Territories` cross-link).
2. **Wave 2 — High-Value Surgical Delta TTS Fixes (1–3 Blocks Per Unit):**
   - **`igcse_edexcel_ww1`:** Add missing **Gallipoli (1915)** (reusing/adapting verified `cie_ww1` `L5 B1–B2` + `Suvla Bay`).
   - **`igcse_edexcel_medicine`:** Fix `L1 B4` (*"opposition to Lister"*), add `Mary Seacole` (`L2 B5`), and insert **WWII surgery (`McIndoe`, `Guinea Pig Club`, `plasma`/blood)** + `Ministry of Health (1919)` / `Landsteiner` / `Curie` / `NHS Act 1946`.
   - **`cie_20c_core`:** Fix `L8 B2` (*"Stalin reacted furiously without asking Moscow"*), add `Upper Silesia`, `Dawes`, `Locarno`, `Kellogg-Briand` (for `Jun 2025` Paper 2 League & 1920s diplomacy!).
   - **`cie_germany`:** Back-port `L4 B2` SA leadership fix from `igcse_edexcel_germany` + `Schacht` / `New Plan` / `autarky`.
   - **`igcse_edexcel_cold_war`:** Restore **`peaceful coexistence`**, `Geneva 1955`, `Austrian State Treaty`, and `Eisenhower/Dulles` inside `L6`.
   - **`cie_usa` & `igcse_edexcel_usa` (shared blocks!):** Fix `L1 B2` (*"slashed income tax cuts"*) & `L1 B3` (*"ministers"*), add `Townsend` (to `cie_usa`), `FDIC`/`FERA`/`HOLC`/`Birth of a Nation`/`Garvey`/`NAACP`.
   - **`cie_ww1`:** Fix `L8 B1` fragment, `L11 B3` syntax, `L10 B3` splice; add `Suvla`/`Kut`/`Caporetto`/`Scheer`/`Jellicoe`.
3. **Wave 3 — Optional Structural Depth & De-Duplication Pass (If Desired):**
   - De-duplicate `igcse_edexcel_ussr` `L1/L2` (deepen `L9 B4–B5` & `L10–L12` `54–67w` stubs + `Order No. 227` + wartime deportations).
   - De-duplicate `igcse_edexcel_medicine` (`L1/L5`, `L4/L6`), `igcse_edexcel_cold_war` (`L1/L2`, `L11/L12`), and `igcse_edexcel_usa` (`L11/L12`).
   - Raise `<80w` blocks across `cie_usa`, `igcse_edexcel_usa`, and `cie_ww1` to `95–120w/B` to support top-band Paper 4 `15m/25m` and 4HI1 `16m` essays.

---

## 6. Post-Audit Read-Only Verification
- `git status` untouched on all curriculum, audio, PDF, spec, and script files.
- Only file written: [`audits/igcse_past_paper_depth_audit.md`](file:///c:/Projects/the-history-revision-hub/audits/igcse_past_paper_depth_audit.md).
- All 11 `audit_gcse_spec_word_lock.cjs --strict` runs exited `0` (`0 Narrative KT gaps | 0 Infographic KT gaps`).
- *Any Wave 2/3 edit must run the mandatory 5-Gate Pre-TTS check and 6-Surface Freshness Closeout (`verify_unit_freshness.cjs <unit_id>`) per `.agents/skills/exam-specification-word-lock-engine/SKILL.md` Step 7.*

---

## 7. Post-Remediation Closeout Appendix

All Wave 1–4 remediation items across the 11 live IGCSE History units have been applied, gated, delta-voiced at 50% Gemini Batch API discount, uploaded to Cloudflare R2, and verified **`100% FRESH`**.

### Summary of Fixes Applied
- **Option-Code Mislabel (`igcse_edexcel_usa`):** Fixed all **`Opt/Option A4` → `Opt/Option A3`** references across **41 files (159 total replacements)**, including `data/timelines/igcse_edexcel_usa.json`, `public/data/timelines/igcse_edexcel_usa.json`, `data/unit_overtures_specs/igcse_edexcel_usa.json`, `public/data/source_tours/igcse_edexcel_usa.json`, and `scripts/igcse_edexcel_configs.cjs`. Re-scan confirmed **`0` remaining USA `Opt/Option A4` hits**.
- **Post-2024 Cambridge Paper 4 Suites (`15m Write an account` + `25m Discuss`):** Added `4 × 15m` models to `cie_germany` and full `4 × 15m + 4 × 25m` suites on L3/L6/L9/L12 to `cie_ww1`, `cie_russia`, and `cie_usa`. All 11 IGCSE units pass `audit_model_calibration.cjs --strict` (`36/36`, `0` parentheses in `>= 8m`, `0` AI-sheen).
- **57 Block Headings Cleaned:** Fixed 7 scrambled headings (`igcse_edexcel_ww1`), 30 generic `1924–1953:` headings (`igcse_edexcel_ussr`), and 20 generic `1943–1972:` headings (`igcse_edexcel_cold_war`).
- **RED/AMBER Content, Factual & Structural Fixes:**
  - Added **Gallipoli** (`1915`, Dardanelles, Anzac Cove, Mustafa Kemal, Suvla Bay, Jan 1916 evacuation) to `public/data/specifications/edexcel_4hi1_ww1.json`, `data/igcse_edexcel_ww1.json` (L8 B4–B5 + Visual Story Sheet + `concept_widget` + `stage_answers`), and `data/` + `public/data/mindmaps/igcse_edexcel_ww1.json`.
  - De-duped and deepened `igcse_edexcel_medicine` (`L1/L5/L6/L12`: Mary Seacole, Röntgen X-rays, Landsteiner ABO, Marie Curie, McIndoe/Guinea Pig Club/freeze-dried plasma, Prontosil/sulphonamide, 1918–19 Ministry of Health/Addison Act, NHS Act 1946, diphtheria/whooping cough/tetanus/BCG), `igcse_edexcel_ussr` (`L1/L2`, `L9–L12`: `victory` by 1929, `Order No. 227`, Bagration, deportations, Beria, Mingrelian Affair), `igcse_edexcel_cold_war` (`L4/L6/L11/L12`: Novikov, `peaceful coexistence`, Geneva 1955, Austrian State Treaty, New Look/Massive Retaliation, Ostpolitik/SALT 1 de-dup), `cie_20c_core` (L8 B2 logic fix, 1919–23 treaties, Upper Silesia, Dawes/Locarno/Kellogg-Briand/Young, Disarmament), `cie_ww1` (3 syntax fixes, Caporetto, Suvla, Kut, Scheer/Jellicoe), `cie_germany` (L4 B2 SA fix, Schacht/New Plan/Mefo/autarky), `igcse_edexcel_germany` (Sec 5 Occupied Territories, Schacht), and `cie_usa`/`igcse_edexcel_usa` (tax/federal fixes, Sanger, WCTU, Ness, Garvey/NAACP, FDIC/SEC/FERA/HOLC/NYA/Townsend, L11/L12 de-dup, `"syndicates"` → `"crime gangs"`).
  - Kept the 7 original Stage Question strings on `cie_20c_core` (4), `cie_germany` (1), and `cie_usa` (2) to stay aligned with existing compiled workbook HTMLs (zero PDF recompiles), weaving their exact entity words naturally into `narrative_blocks`.
  - Split `> 30w` sentences and trimmed 2 over-bold paragraphs (`igcse_edexcel_germany L12 B3`, `igcse_edexcel_usa L11 B1`); refreshed curated Spotlight `stage_answers` entries and exact hashes (`cie_20c_core`, `igcse_edexcel_ussr`, `igcse_edexcel_cold_war`, `igcse_edexcel_ww1`, `igcse_edexcel_usa`, `igcse_edexcel_medicine`).
  - Added 12 exam-entity pills across 8 mind maps (`data/mindmaps/` + `public/data/mindmaps/`), co-adapted shifted `concept_widget` organisers, and re-stamped all 71 stale `prose_hash` values across `data/`, `public/data/`, `units/*/data.js`, and `public/units/*/data.js`.
  - Realigned quiz grounding and `options[]` arrays across all affected lessons (`audit_donow_grounding.cjs`: **`126` → `0` issues across the entire repo**).

### Delta Studio TTS & Cloudflare R2 Sync
Synthesized via `scripts/sync_unit_studio_media.mjs` (Gemini Batch API, 50% discount, `0` failures, exact acoustic timings synced, SHA-256 hashes locked):

| Unit ID | Mode | Delta Clips Synthesized |
|---|---|---:|
| `cie_20c_core` | `--lessons-only` | 20 |
| `cie_ww1` | `--lessons-only` | 10 |
| `cie_germany` | `--lessons-only` | 10 |
| `cie_russia` | untouched (`60/60` matched) | 0 |
| `cie_usa` | `--lessons-only` | 14 |
| `igcse_edexcel_germany` | `--lessons-only` | 8 |
| `igcse_edexcel_ussr` | `--lessons-only` | 26 |
| `igcse_edexcel_cold_war` | `--lessons-only` | 16 |
| `igcse_edexcel_usa` | `--lessons-only` | 20 |
| `igcse_edexcel_medicine` | `--lessons-only` | 16 |
| `igcse_edexcel_ww1` | lessons + L8 Gallipoli VSS + prologues/sources | 41 |
| **Total Synthesized** | | **181** |

- **Cloudflare R2 Upload (`npm run sync:audio:r2`):** **`267 uploaded, 1,605 skipped, 0 failed`** (`35.4 MB`, `2.7s`).

### Final Verification Gates
| Gate | Result |
|---|---|
| `audit_gcse_spec_word_lock.cjs <unit> --strict --include-mindmap` (11/11) | **PASS** (`0` Narrative / `0` Infographic / `0` Mind-Map gaps) |
| `audit_exam_question_spec_lock.cjs <unit> --strict` (11/11) | **PASS** (`0` off-spec stems) |
| `audit_model_calibration.cjs <unit> --strict` (11/11) | **PASS** (`36/36` per unit, `0` parentheses in `>= 8m`) |
| `audit_donow_grounding.cjs` (entire repo) | **PASS** (`0` issues, down from `126`) |
| `audit_readability.cjs <unit> --strict` (11/11 via `sync_unit.cjs`) | **PASS** (`0` violations) |
| `verify_vocab_parity.cjs <unit>` (11/11 via `sync_unit.cjs`) | **PASS** (`0` errors / `0` warnings) |
| `sync_unit.cjs <unit> --skip-pdfs --skip-cross-archive` (11/11) | **PASS** (`100% COMPLETE` on all 11) |
| `sync_visual_story_sheets.cjs igcse_edexcel_ww1` | **PASS** (`12` sheets verified) |
| `build_database.cjs` | **PASS** (`database.json` 78 keys, `database_index.json` 76 units) |
| `verify_unit_freshness.cjs` (all 11 IGCSE units) | **PASS** (`100% FRESH`, exit `0`) |
| USA `Opt/Option A4` repo scan | **PASS** (`0` remaining hits) |
| `verify_sanitization.cjs` | **PASS** (`20,112` files inspected, `0` issues) |
| `npm run audit:security` | **PASS** (security, API, privacy/GDPR, attribution) |
| `npm run build` | **PASS** (`dist/` clean, `13,538` files `< 20,000` cap, `0` files `>= 25 MiB`) |

*Note: All changes remain local (uncommitted and unpushed) pending user review in the concurrent working tree.*

---

## 8. CIE 0470/0977 Full Tier 3 (+ Tier 1 + Tier 0) Perfection Closeout (30 December 2026)

Executed end-to-end inside isolated worktree `C:\Projects\historystep-cie-0470-tier3` (`worktree/cie-0470-tier3`, branched from `415491536`), keeping `c:\Projects\historystep` and parallel board worktrees untouched.

### Before → After Narrative Density (`< 95w` Eliminated Across All 300 Blocks)
| Unit | Before Words | After Words | Min–Max Block | `< 95w` Before → After | Untouched (`$0.00`) | Delta TTS Clips |
|---|---:|---:|---|---|---:|---:|
| `cie_20c_core` | `5,236w` | **`5,869w`** (`+633w`) | `95–105w` | `54/60 → 0/60` | `5` | **`55`** *(incl. `L3 B1` em-dash fix)* |
| `cie_germany` | `5,278w` | **`5,829w`** (`+551w`) | `95–106w` | `51/60 → 0/60` | `9` | **`51`** |
| `cie_russia` | `5,538w` | **`5,870w`** (`+332w`) | `95–103w` | `39/60 → 0/60` | `20` | **`40`** *(incl. `L6 B5` Scissors Crisis)* |
| `cie_usa` | `5,102w` | **`5,817w`** (`+715w`) | `95–106w` | `41/60 → 0/60` | `19` | **`41`** |
| `cie_ww1` | `4,831w` | **`5,807w`** (`+976w`) | `95–101w` | `56/60 → 0/60` | `4` | **`56`** *(incl. `L1 B2` BEF restoration)* |
| **Total (5 Units)** | **`25,985w`** | **`29,192w`** (`+3,207w`) | **`95–106w`** | **`241/300 → 0/300`** | **`57`** | **`243`** *(50% Batch discount)* |

### Tier 1, Tier 0 & Stale-Surface Cleanups Shipped
- **Tier 1 Grade 8–9 Terms (Prose + Mind Maps + `examiner_tip`s):** `Stresa Front` (`cie_20c_core L4 B4`), `Battle of Dogger Bank` (`cie_ww1 L6 B1`), and all 9 `cie_russia` terms (`Pale of Settlement`, `Scissors Crisis`, `Ryutin` / `Ryutin Platform`, `Genrikh Yagoda`, `Short Course`, `Pavlik Morozov`, `“Dizzy with Success”`, `sovkhoz`, `Motor Tractor Stations (MTS)`). Zero post-1941 boundary bleed (`0` `Order No. 227` hits).
- **Tier 0 (`$0.00` TTS):** Upgraded `cie_20c_core L5 Q3` & `L11 Q3` from `7m → 8m` (matching post-2024 Cambridge `0470` Paper 2 `7+8+8+8+9 = 40m`, `spag_marks: 0`, zero `()` in models); removed all remaining banned `syndicates` (`cie_usa` `L6 Q2` + 2 mock-bank hits → `organised crime gangs`, **`0`** remaining across all 5 units); tightened `13` `cie_usa` `1920–1929:` and `8` `cie_ww1` `1914–1918:` generic heading prefixes; reinforced `cie_germany L11` (`Schacht`, `New Plan`, `Mefo bills`, `autarky`) & `cie_20c_core L1–L4/L7/L11` `examiner_tip` cues.
- **Hidden Non-Prose Defects Caught & Fixed:** Cleared stale legacy strings inside `visual_story_sheet` cards & connectives (`cie_20c_core L8` *"without asking Moscow"*, `cie_germany L4` *"led by Ernst Röhm"*, `cie_usa L1` *"slashed income tax cuts"* / *"ministers"*, `cie_ww1 L8/L10/L11` syntax fragments), restored *British Expeditionary Force* in `cie_ww1 L1 B2`, sharpened `cie_20c_core L4 Q19` to Disarmament Conference (`stage 1`), aligned `45` quiz answer/option groundings across all 5 units (`audit_donow_grounding.cjs`: `0` issues repo-wide), refreshed `3` protected-curated Spotlight entries to `<= 20w` bullets (`0` stale hashes, `0` parentheses), and re-stamped `12` `concept_widget.prose_hash` values across all mirrors.

### Studio TTS, R2 Sync, Print Compiles & Gates
- **Gemini Batch API TTS:** `243 / 243` clips synthesized at 50% discount (`0` failures), exact acoustic timings locked (`timings.json`).
- **Cloudflare R2 Audio (`sync:audio:r2`):** **`331` uploaded, `796` skipped, `0` failed** (`50.5 MB`, `4.2s`).
- **28-Page Master Textbooks & Workbooks (`sync_unit.cjs`):** All 5 `cie_*_textbook.pdf` (`28/28p` each) + `cie_russia_pupil_workbook.pdf` (`32p`) + 12 `cie_russia` lesson worksheets compiled with **`0` overflows and `0` pages exceeding 150px dead space**; PNG previews inspected (`cie_20c_core`, `cie_germany`, `cie_russia`, `cie_usa`, `cie_ww1`, `cie_russia_wb`).
- **Cloudflare R2 PDFs (`sync:pdfs:r2`):** **`116` uploaded, `6` skipped, `0` failed** (`139.4 MB`, `4.3s`).
- **Pre-TTS & Freshness Gates:** `audit_gcse_spec_word_lock --strict --include-mindmap` (`5/5 PASS`), `audit_exam_question_spec_lock --strict --stem-strict` (`5/5 PASS`), `audit_model_calibration --strict` (`5/5`, `36/36`), `audit_readability --strict --language-strict` (`5/5 PASS`), `audit_narrative_craft --strict` (`5/5 PASS`), `audit_narrative_question_answerability --strict` (`5/5 PASS`), `audit_unit_hygiene` (`5/5`, `0` errors / `0` warnings), `audit_all_workbook_app_questions cie_russia` (`PASS`), `audit_donow_grounding` (`PASS` repo-wide), `build_database.cjs` (`86` keys / `84` units, `76.39 MB`), `verify_unit_freshness.cjs` (`5/5 100% FRESH`).
---

## 9. 30 Dec 2026 Edexcel 4HI1 Option D + `$0.00` Parity Closeout

Executed strictly inside isolated git worktree `C:\Projects\historystep-edexcel-4hi1-patch` (branch `worktree/edexcel-4hi1-patch`) so concurrent board audits on `main` remained completely untouched. Zero non-4HI1 units were modified.

### Final Live Edexcel 4HI1 Metrics (Pure Prose, Excluding `[X.Y]` Paragraph Markers)

| Unit (`Code`) | Pure Words | Avg L / B | Range (`<80w`) | Hygiene (`--strict`) | Spec Lock (`N/I/M`) | Calibration | KI |
|---|---:|---:|---|---:|---|---|---:|
| `igcse_edexcel_germany` (`4HI1/01 Opt 3`) | `5,393w` | `449w / 90w` | `80–106w` (**`0`**) | `0 err, 0 warn` | `0 / 0 / 0` (`44`) | `36/36` | `18` |
| `igcse_edexcel_cold_war` (`4HI1/01 Opt 6`) | `5,968w` | `497w / 99w` | `81–115w` (**`0`**) | `0 err, 0 warn` | `0 / 0 / 0` (`35`) | `36/36` | `18` |
| `igcse_edexcel_ussr` (`4HI1/01 Opt 5`) | `5,470w` | `456w / 91w` | `80–107w` (**`0`**) | `0 err, 0 warn` | `0 / 0 / 0` (`36`) | `36/36` | `18` |
| `igcse_edexcel_usa` (`4HI1/02 Opt A3`) | `5,340w` | `445w / 89w` | `80–106w` (**`0`**) | `0 err, 0 warn` | `0 / 0 / 0` (`34`) | `36/36` | `18` |
| `igcse_edexcel_medicine` (`4HI1/02 Opt B2`) | `5,717w` | `476w / 95w` | `80–117w` (**`0`**) | `0 err, 0 warn` | `0 / 0 / 0` (`32`) | `36/36` | `18` |
| `igcse_edexcel_ww1` (`4HI1/02 Opt A1`) | `5,694w` | `475w / 95w` | `83–114w` (**`0`**) | `0 err, 0 warn` | `0 / 0 / 0` (`27`) | `36/36` | `19` |
| **Total (6 units)** | **`33,582w`** | **`466w / 93w`** | **`0 / 360 <80w`** | **`0 err, 0 warn`** | **`0 / 0 / 0`** | **`216/216`** | — |

### Scope Executed
- **Option D Accuracy & Lean-Block Remediation (`37` Lesson Blocks):**
  - `igcse_edexcel_germany` (`9` blocks): fixed `L10 B2` (*Economics Minister* Hjalmar Schacht) and deepened `L3 B4`, `L9 B2/B3/B5`, `L10 B3`, `L11 B2`, `L12 B1/B2`.
  - `igcse_edexcel_ussr` (`7` blocks): deepened `L5 B2`, `L7 B2–B5`, `L8 B4`, `L9 B3`.
  - `igcse_edexcel_usa` (`21` blocks): fixed `L11 B2` (Frances Perkins → *first female Cabinet member*; synced Spotlight `lesson_11` S2) and deepened `L1 B1`, `L2 B1/B5`, `L3 B1/B3`, `L5 B4`, `L6 B1/B5`, `L7 B1/B4`, `L8 B1/B3`, `L9 B1/B4/B5`, `L10 B3–B5`, `L11 B5`, `L12 B3` (dropping USA readability FK from `17.6` → `16.7` / ProseFK `16.9` → `16.0`). Also cleared 3 pre-existing quiz readability flags (`L10 Q14`, `L11 Q8`, `L12 Q19`).
- **`$0.00` Assessment & Source Parity (+1 Gallipoli Source Clip):**
  - **`igcse_edexcel_ww1` `L8`:** updated `L8 B5` Layer 2 image to MRD-cleared `l08_banner_anzac_cove_1915.jpg`, moved `sD` `target_stage` `4 → 3`, replaced `sE` with *Mustafa Kemal’s Order at Chunuk Bair (25 April 1915)* (`target_stage: 5`, `image: null`), appended Key Individual **Mustafa Kemal** (`ki_mustafa_kemal.jpg`, `KI=19`), wove `Admiral Jellicoe`/`Admiral Scheer` into the convoy 16m mock model, and appended a standalone **Gallipoli 16m interpretation** mock-bank item (`igcse_edexcel_ww1_lesson_8_gallipoli_mock_practice`).
  - **Mock-bank & `exam_practice` entity parity:** wove `Schacht`/`New Plan`/`Mefo bills`/`General Government` (`germany`), `Novikov Telegram`/`Austrian State Treaty`/`Massive Retaliation` (`cold_war`), `Order No. 227`/`Operation Bagration`/`Mingrelian Affair`/`Dizzy with Success`/`sovkhoz` + `L10` Tehran context (`ussr`), `subtitle` `(2027–2029)` + `Scopes Monkey Trial`/`FDIC`/`FERA`/`HOLC`/`NYA` (`usa`), and `Archibald McIndoe`/`freeze-dried plasma`/`Ministry of Health`/`NHS Act 1946`/`BCG`/`Prontosil` (`medicine`) with zero parentheses in `>= 8m` models.
- **Downstream Sync & Hashes:** re-stamped `prose_hash` / `prose_fp` on `narrative_blocks`, `concept_widget` (including 10 `post_stage_5` whole-lesson hashes in `usa`/`ussr`), `visual_story_sheet.cards[*].paired_prose_hash`, and curated Spotlight entries (`public/data/stage_answers/`).
- **Delta Studio TTS & Cloudflare R2 Sync:**
  - `37` lesson clips via 50%-off Gemini Batch API (`9` `germany` + `7` `ussr` + `21` `usa`, exact acoustic timings merged, SHA-256 locked).
  - `1` replaced WW1 Gallipoli source clip (`public/audio/sources/igcse_edexcel_ww1/lesson_8_sE.mp3`, `49 KB`, `12.52s`, `male_historian`, aligned timings + hash merged without re-synthesizing the other 95 R2-hosted clips).
  - `npm run sync:audio:r2`: **`126 uploaded, 796 skipped, 0 failed`** (`8.1 MB`, `1.8s`).
- **Verification Summary:** `0/0/0` spec word-lock gaps, `0` off-spec exam stems, `216/216` model calibration, `0` readability violations, `0 error(s) / 0 warning(s)` `audit_unit_hygiene.cjs --strict`, `0` answerability errors, `0` Do Now grounding issues repo-wide, `0` summative mock calibration issues across 43 units, `100%` WW1 image integrity, and `100% FRESH` across all 6 units.
