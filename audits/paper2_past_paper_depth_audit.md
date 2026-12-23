# Pearson Edexcel GCSE (9–1) History Paper 2 — Past-Paper & Specification Depth Audit

> **Audit Scope & Lock:** Strictly **READ-ONLY** audit across all 7 live Edexcel `1HI0` Paper 2 units on HistoryStep (`american_west`, `gcse_cold_war`, `cme_new`, `anglo_saxon_norman`, `richard_and_john`, `henry_viii_ministers`, `eee`). Excludes `spain_new_world` (audited separately) and unbuilt `british_america`.
>
> **Universal Finished-Unit Narrative-Block Lock:** All 7 units hold live Studio audio and print suites and pass `scripts/audit_gcse_spec_word_lock.cjs` with **0 Narrative KT gaps | 0 Infographic KT gaps**. Zero files under `data/*.json`, `public/audio/`, or `public/pdfs/` were edited, and zero TTS was run. Every finding below isolates **genuine exam-answerability gaps, compression bottlenecks, or concrete prose defects** — never cosmetic Flesch-Kincaid or readability tweaks.

**Audit Date:** 23 December 2026  
**Baseline Commit:** `8fa588dfd` (`feat(spain_new_world): Wave 1-2 spec-locked 12-lesson data...`)  
**Past-Paper Corpus:** Real Pearson Edexcel `1HI0` questions & stimulus bullets from **2018–2025** (including the **June 2025** series and its updated Booklet P / Booklet B Q1 formats).

---

## 1. Executive Dashboard — All 7 Live Paper 2 Units Ranked

Ranked from most exam-ready (`#1`) to highest remediation priority (`#7`):

| Rank | Unit (`Option`) | Booklet | L / B / Words | Avg L / B | Min–Max B (`<95w`) | Spec Lock (`audit_gcse_spec_word_lock`) | Mocks / Dossiers | RED | AMBER | Status | Primary Fix Route |
|---:|---|---|---:|---:|---:|---|---:|---:|---:|---|---|
| **1** | [`eee`](file:///c:/Projects/the-history-revision-hub/data/eee.json) (`B4`) | B | 12 / 60 / 6,190w | 516w / 103w | 88–112w (`2`) | 79 clauses • **0 gaps** | 9 / 31 | **0** | **4** | **GREEN** (minor polish) | **$0.00 TTS** (`exam_practice` / `sources` / `key_individuals`) |
| **2** | [`anglo_saxon_norman`](file:///c:/Projects/the-history-revision-hub/data/anglo_saxon_norman.json) (`B1`) | B | 12 / 60 / 6,381w | 532w / 106w | 87–119w (`3`) | 106 clauses • **0 gaps** | 4 / 14 | **0** | **4** | **GREEN** (1 depth spot) | **$0.00 TTS** now; future prose pass for KT3.1 trade/village |
| **3** | [`american_west`](file:///c:/Projects/the-history-revision-hub/data/american_west.json) (`P3`) | P | 12 / 60 / 7,279w | 607w / 121w | 96–156w (`0`) | 92 clauses • **0 gaps** | 4 / 14 | **0** | **8** *(+4 typos)* | **AMBER** *(prose glitch!)* | **$0.00 TTS** for exam depth; **4-block audio refresh** for copy-paste glitches |
| **4** | [`henry_viii_ministers`](file:///c:/Projects/the-history-revision-hub/data/henry_viii_ministers.json) (`B3`) | B | 12 / 60 / 6,832w | 569w / 114w | 98–133w (`0`) | 95 clauses • **0 gaps** | 4 / 16 | **1** | **3** | **AMBER** *(1 RED miss)* | **$0.00 TTS** patch immediately; add `Treaty of Toledo` on next audio refresh |
| **5** | [`cme_new`](file:///c:/Projects/the-history-revision-hub/data/cme_new.json) (`P5`) | P | 13* / 65 / 7,618w *(6,985w ex.)* | 586w / 117w | 106–132w (`0`) | 89 clauses • **0 gaps** | 9 / 27 | **1** | **6** | **AMBER** *(1 RED miss)* | **$0.00 TTS** patch immediately; add `King Farouk (1952)` on next audio refresh |
| **6** | [`gcse_cold_war`](file:///c:/Projects/the-history-revision-hub/data/gcse_cold_war.json) (`P4`) | P | 12 / 60 / 6,006w | 501w / 100w | 87–116w (**`11`**) | 78 clauses • **0 gaps** | 4 / 18 | **0** | **12** | **AMBER** *(thinnest unit)* | **$0.00 TTS** first (`mock_exam_bank_cold_war.js`); selective KT1.2/2.1/2.2/3.1 refresh |
| **7** | [`richard_and_john`](file:///c:/Projects/the-history-revision-hub/data/richard_and_john.json) (`B2`) | B | 12 / 60 / 6,477w | 540w / 108w | **73**–135w (**`6`**) | 99 clauses • **0 gaps** | 4 / 16 | **2** | **6** | **RED** *(2 stimulus misses)* | **$0.00 TTS** patch immediately; add `church courts` & `Lusignan family` on refresh |

*\*`cme_new` includes non-examined prequel `lesson_0` (`KT 1.0: Imperial Promises & The British Mandate, 1915–1939`, 633w); its 12 examined lessons total 6,985w / 60 blocks.*

### Key Cross-Unit Takeaways
1. **Spec word-lock passes 100% (7/7), yet real stimulus bullets still slip through:** Automated Key-Topic keyword audits cannot catch **sub-clause past-paper stimulus bullets** pulled from textbooks rather than bold spec headings — e.g., **`the Treaty of Toledo (1539)`** (B3 June 2025), **`the abdication of King Farouk (1952)`** (P5 June 2024), **`church courts`** (B2 June 2024), and **`the Lusignan family`** (B2 Nov 2020).
2. **Only 4 genuine `RED` gaps across ~120 real past-paper questions tested:** That confirms HistoryStep's Paper 2 baseline is remarkably exam-strong. Every `RED` can be bridged at **`$0.00 TTS`** immediately in `exam_practice` / `sources` / `key_individuals` / `mock_exam_bank_*.js`, then permanently folded into `narrative_blocks` during a single future low-cost delta TTS pass (SHA-256 hashing in `audio_hashes.json` means **only ~1 block per gap** ever re-voices!).
3. **Urgent non-spec prose glitch in `american_west`:** Four regex/copy-paste defects were caught in `data/american_west.json` (`L9 B1` *"Warriors won it by riding sulky ploughs"*, `L9 B2` *"Their attack wiped out at least 15% to 50%"*, `L3 B1` *"and driving minority miners off"*, and `L12 B4` *"By the mid-1880s, significance: changing government attitudes"*). Unlike FK tweaks, those **do** justify a targeted 4-block fix & delta TTS pass.
4. **2025 Edexcel Q1 Format Hygiene Note:** Starting **June 2025**, Edexcel split Paper 2 Q1 into two **separate-topic** mini-items:
   - **Booklet P (`P3/P4/P5`):** `Q1(a)` *Explain one consequence of [Event A]* [4m] + `Q1(b)` *Explain one consequence of [Event B]* [4m].
   - **Booklet B (`B1–B4`):** `Q1(a)` *Describe one feature of [Topic A]* [2m] + `Q1(b)` *Describe one feature of [Topic B]* [2m].
   - **Observed Minor Lag:** `eee` already models two distinct topics on every lesson. `anglo_saxon_norman`, `richard_and_john`, and `henry_viii_ministers` still repeat the **same** topic in `1(a)` & `1(b)` (and `richard_and_john` KT3.3–3.4 retains `"Describe two..."`), while `american_west`, `gcse_cold_war`, and `cme_new` mix single-`1(a)` headers with multi-item sets. All fixable at **`$0.00 TTS`** in `exam_practice`.

---

## 2. Grading Rubric

- **RED (Missing Stimulus / Unanswerable):** A real Edexcel 2018–2025 past-paper prompt or stimulus bullet is absent or factually missing from student-facing `narrative_blocks` (cannot be recalled from the narrative prose alone).
- **AMBER (Thin / Crowded):** A standalone 8m, 12m, or 16m past-paper topic is compressed into a single thin block (~45–115w), split loosely across unrelated lessons, or lacks one causal strand/specific term needed for top Level 3 / Level 4 marks.
- **GREEN (Exam-Ready):** Chronological and causal detail inside `narrative_blocks` is sufficient for a Year 11 pupil to hit Level 3 / Level 4 marks independently.

### Zero-TTS (`$0.00`) Patch Targets (Verified Repo Paths)
| Unit | Unit JSON (`exam_practice`, `sources`, `key_individuals`, `mock_exams`) | Dedicated Mock Bank File |
|---|---|---|
| `american_west` | `data/american_west.json` | `src/engine/mock_exam_bank_american_west.js` |
| `gcse_cold_war` | `data/gcse_cold_war.json` | `src/engine/mock_exam_bank_cold_war.js` |
| `cme_new` | `data/cme_new.json` | `src/engine/mock_exam_bank_p1_p2.js` |
| `anglo_saxon_norman` | `data/anglo_saxon_norman.json` | `src/engine/mock_exam_bank_anglo_saxon_norman.js` |
| `richard_and_john` | `data/richard_and_john.json` | `src/engine/mock_exam_bank_richard_and_john.js` |
| `henry_viii_ministers` | `data/henry_viii_ministers.json` | `src/engine/mock_exam_bank_henry_viii_ministers.js` |
| `eee` | `data/eee.json` | `src/engine/mock_exam_bank_p1_p2.js` *(+ `data/raw_mocks/eee/`)* |

---

## 3. Unit-by-Unit Audit Breakdown

---

### 3.1 `american_west` — Option P3 (`1HI0/P3`)
- **Spec file:** [`paper2_p3_american_west.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper2_p3_american_west.json) (24 topics / 92 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **7,279w** (avg **607w/L**, **121w/B**, range `96–156w`, **0 blocks `<95w`**)
- **Mocks / Key Individuals:** 4 mocks, 14 dossiers

#### Lesson Word-Count Profile
| Lesson | Title | Words | Block Breakdown (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Indigenous Peoples — Beliefs & Ways of Life | 585w | `113, 109, 111, 118, 134` |
| L2 | KT 1.2: Migration & Early Settlement, 1836–50 | 586w | `113, 127, 119, 116, 111` |
| L3 | KT 1.3: Early Settlement Problems & Frontier Lawlessness | 571w | `120, 112, 110, 123, 106` |
| L4 | KT 1.4: US Policy, Permanent Indian Frontier & 1851 Treaties | 564w | `117, 119, 96, 112, 120` |
| L5 | KT 2.1: Railroads, 1862 Homestead Act & Farming Solutions | 598w | `128, 126, 120, 111, 113` |
| L6 | KT 2.2: Growth of Ranching, Cowboys & Cattle Barons | 601w | `118, 122, 110, 140, 111` |
| L7 | KT 2.3: Law & Order in Cow Towns & Railroad Settlements | 591w | `109, 141, 116, 123, 102` |
| L8 | KT 2.4: Plains Wars & Changing Indigenous Lives, 1862–75 | 677w | `108, 133, 156, 142, 138` |
| L9 | KT 3.1: Farming Technology, 1886–87 Winter & Exodusters | 585w | `118, 113, 103, 127, 124` |
| L10 | KT 3.2: Sheriffs, Billy the Kid, OK Corral & Johnson County War | 618w | `116, 123, 123, 133, 123` |
| L11 | KT 3.3: Little Bighorn, Ghost Dance & Wounded Knee | 665w | `122, 136, 134, 127, 146` |
| L12 | KT 3.4: Extermination of Buffalo, Reservations & Dawes Act | 638w | `148, 114, 123, 136, 117` |

#### Urgent Prose Defects Discovered (Read-Only Flags — Future Delta TTS Fix)
> [!WARNING]
> These are **not** cosmetic FK tweaks — they are literal copy-paste/syntax corruptions currently sitting in live student prose:
> 1. **`L9 B1` (`KT 3.1`):** *"Warriors won it by riding **sulky ploughs**, mechanical seed drills..."* (sentence stem copied from `L1 B5` counting coup!).
> 2. **`L9 B2` (`KT 3.1`):** *"Their attack wiped out at least **15% to 50%** of northern herds..."* (sentence stem copied from `L11 B2` Little Bighorn!).
> 3. **`L3 B1` (`KT 1.3`):** *"...Lawmakers imposed California's punitive Foreign Miners' Tax **and driving minority miners off** rich claims..."* (broken grammar fragment).
> 4. **`L12 B4` (`KT 3.4`):** *"By the mid-1880s, **significance: changing government attitudes to Indigenous peoples** united land-hungry westerners..."* (raw spec-heading paste inside sentence).

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Edexcel Prompt & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1 | Consequences: California Gold Rush (1849) for migration | `L2 B4` (116w), `L3 B1` (120w) | **GREEN** | — |
| 2019 Q1 | Consequences: Fort Laramie Treaty (1868) | `L8 B4` (142w) | **GREEN** | — |
| 2020 Q1 | Consequences: Dawes Act (1887) | `L12 B4` (136w) | **GREEN** | Fix inline `"significance:"` paste on refresh |
| 2021 Q1 | Consequences: Manifest Destiny for migration | `L2 B1` (113w) | **GREEN** | — |
| 2022 Q1 | Consequences: Homestead Act (1862) | `L5 B2` (126w) | **GREEN** | — |
| 2023 Q1 | Consequences: New technology for farmers | `L5 B4` (111w), `L9 B1` (118w) | **GREEN** | Fix `L9 B1` `"Warriors won it"` glitch |
| 2023 Q1* | Consequences: Winter of 1886–87 for cattle industry | `L9 B2–B3` (216w) | **GREEN** | Fix `L9 B2` `"Their attack wiped out"` glitch |
| 2024 Q1 | Consequences: Extermination of the buffalo / Dawes Act (1887) | `L12 B1` (148w), `L12 B4` (136w) | **GREEN** | — |
| **2025 Q1(a)** | **Consequence: Growth of the cattle industry (1866–76) for Indigenous peoples of the Plains** | **1 clause** in `L8 B1` (*"devoured prairie grass"*) + 1 phrase in `L6 B3` (*"as buffalo herds shrank"*) | **AMBER (A1)** | **$0.00 TTS:** Add explicit model + source link in `L8` `exam_practice` & `mock_exam_bank_american_west.js`; optional 2-sentence refresh linking long drives → grass/buffalo loss → reservation pressure |
| 2025 Q1(b) | Consequence: Little Crow's War (1862) | `L8 B2` (133w: starvation, Myrick, 38 hanged, Crow Creek) | **GREEN** | — |
| 2018 Q2 | Narrative: Conflict with Plains Indians 1862–64 (`Little Crow`, `Colonel Chivington`) | `L8 B2–B3` (289w; both bullets rich) | **GREEN** | — |
| 2019 Q2 | Narrative: Mormon migration 1846–47 (`attitudes towards Mormons`, `Great Salt Lake`) | `L2 B3–B4` (235w) | **GREEN** | — |
| 2020* Q2 | Narrative: Law & order c1876–c1895 (`Wyatt Earp`/`OK Corral`, `Johnson County War`) | `L10 B1–B5` (618w) | **GREEN** | — |
| 2021 Q2 | Narrative: Range wars (`Rustling`, `Johnson County War 1892`) | `L6 B5` (111w), `L10 B3–B5` (379w) | **GREEN** | — |
| 2022 Q2 | Narrative: Changes to cattle industry c1876–c1890 (`Overstocking`, `Winter 1886–87`) | `L9 B2–B3` (216w) | **GREEN** | Fix `L9 B2` glitch |
| **2023 Q2** | **Narrative: Spread of railroad network c1862–75 (`Pacific Railroad Act 1862`, `Immigration`)** | `L5 B1` (128w) + `L5 B5` (113w); **post-1869 expansion (1869–75) fragmented** across `L6`/`L12` | **AMBER (A5)** | **$0.00 TTS:** Add chronological 1862–75 model answer (`mock_exam_bank_american_west.js`) tying Kansas Pacific / Northern Pacific branch lines to immigration |
| **2024 Q2** | **Narrative: Donner Party expedition (`shortcut`, `snow blizzards`)** | Single block `L2 B2` (127w) inside crowded 5-topic lesson (Oregon, Mormons, Salt Lake, Gold Rush, Plains farming) | **AMBER (A6)** | **$0.00 TTS:** Expand `Source B` (Virginia Reed) context / `exam_practice` 8m narrative timeline (departure date, axle loss, Hastings delay, rescue parties) |
| 2025 Q2 | Narrative: Early migration West 1835–49 (`The Oregon Trail`, `California Gold Rush 1849`) | `L2 B1–B4` (475w) | **GREEN** | — |
| 2018 Q3a | Importance: Beliefs about land & nature | `L1 B4` (118w) | **GREEN** | — |
| **2018 Q3b** | **Importance: Timber Culture Act (1873) for settlement** | **~55w half-block** `L5 B3 [3.2]` | **AMBER (A2)** | **$0.00 TTS:** Add 8m model & Layer 3 note (16m acres claimed, windbreak/fuel mechanics, fraud/drought limits) |
| 2018 Q3c | Importance: Johnson County War (1892) | `L10 B3–B5` (379w) | **GREEN** | — |
| 2019 Q3a–c | Importance: Ranching/cowboys; Exodusters 1879; Buffalo extermination | `L6 B4`+`L9 B3`; `L9 B4` (127w); `L12 B1` (148w) | **GREEN** | — |
| **2020 Q3a** | **Importance: Indian Appropriations Act (1851)** | Single **96w** block `L4 B3` | **AMBER (A3)** | **$0.00 TTS:** Deepen `exam_practice` WAGOLL linking 1851 appropriation → precedent for reservation system & annuity dependency |
| 2020 Q3b | Importance: Oregon Trail for early migration | `L2 B1–B2` (240w) | **GREEN** | — |
| **2020 Q3c** | **Importance: American Civil War for settlement in the West** | Passing clauses only (`L5 B1`, `L6 B1`, `L8 B2`) | **AMBER (A4)** | **$0.00 TTS:** Add structured Q3 model + Layer 3 note (Northern Congress unblocked 1862 Acts, ex-soldiers & freed Black migrants, cattle beef demand) |
| 2021 Q3a–c | Importance: Railroad expansion; Gold prospecting; Farming tech | `L5 B1,B5`; `L4 B5`,`L8 B1,3,5`; `L5 B4`,`L9 B1` | **GREEN** | — |
| 2022 Q3a–c | Importance: Gold Rush 1849; Federal government law/order; Red Cloud's War | `L2 B4`; `L3 B2,5`+`L7 B4`; `L8 B4` (142w) | **GREEN** | — |
| 2023 Q3a | Importance: The band for Plains Indian society | `L1 B1` (113w — tight but complete) | **GREEN** | — |
| **2023 Q3b** | **Importance: Joseph McCoy for the cattle industry** | **~60w half-block** `L6 B2 [2.2]` (shared with Goodnight) | **AMBER (A7)** | **$0.00 TTS:** Leverage `L6 Source A` (McCoy 1874) + add dedicated 8m model in `exam_practice` / dossier |
| 2023 Q3c | Importance: Wounded Knee Massacre (1890) | `L11 B5` (146w) | **GREEN** | — |
| **2024 Q3a** | **Importance: Goodnight-Loving Trail (1866)** | **~60w half-block** `L6 B2 [2.1]` (shared with McCoy) | **AMBER (A7)** | **$0.00 TTS:** Add dedicated 8m model + `key_individuals` dossier card highlighting cattle-drive market unlock |
| 2024 Q3b | Importance: Little Crow's War (1862) for Santee Sioux | `L8 B2` (133w) | **GREEN** | — |
| **2024 Q3c** | **Importance: Lincoln County War (1878) for law enforcement** | `L10 B1` (116w — narrative facts strong, **thin causal link to *law-enforcement impact***) | **AMBER (A8)** | **$0.00 TTS:** Add 8m model explaining faction capture of sheriffs, failure of Gov. Lew Wallace, outlaw legend vs federal weakness |
| 2025 Q3a–c | Importance: Homestead Act 1862; End of open range; Reservations | `L5 B2,5`; `L9 B2–B3`; `L12 B2–B3` | **GREEN** | — |

---

### 3.2 `gcse_cold_war` — Option P4 (`1HI0/P4`)
- **Spec file:** [`paper2_p4_superpower_cold_war.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper2_p4_superpower_cold_war.json) (26 topics / 78 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **6,006w** *(thinnest unit across all 7!)* (avg **501w/L**, **100w/B**, range `87–116w`, **11 blocks `<95w`**)
- **Mocks / Key Individuals:** 4 mocks, 18 dossiers

#### Lesson Word-Count Profile
| Lesson | Title | Words | Block Breakdown (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Grand Alliance & Wartime Conferences, 1941–45 | 546w | `111, 113, 108, 98, 116` |
| L2 | KT 1.2: Telegrams, Satellite States, Truman Doctrine & Marshall Plan | **489w** | `109, 101, 91, 94, 94` |
| L3 | KT 1.3: Berlin Crisis (1948–49), NATO, Arms Race & Warsaw Pact | 500w | `97, 105, 100, 102, 96` |
| L4 | KT 1.4: Hungarian Uprising & International Reaction, 1956 | 504w | `100, 99, 99, 98, 108` |
| L5 | KT 2.1: Berlin Crisis, Summits & Berlin Wall, 1958–63 | 516w | `102, 101, 101, 101, 111` |
| L6 | KT 2.2: Cuban Revolution, Bay of Pigs & Thirteen Days, 1959–62 | 522w | `107, 107, 102, 111, 95` |
| L7 | KT 2.3: Czechoslovakia & Dubček's Prague Spring, 1968 | 518w | `100, 103, 104, 102, 109` |
| L8 | KT 2.4: Soviet Invasion, Brezhnev Doctrine & Reaction, 1968–70 | **491w** | `96, 99, 100, 96, 100` |
| L9 | KT 3.1: Détente — SALT 1, Helsinki Accords & SALT 2, 1970–79 | **464w** | **`95, 93, 87, 91, 98`** *(shortest Paper 2 lesson!)* |
| L10 | KT 3.2: Afghanistan, Olympic Boycotts & 'Second Cold War', 1979–85 | **476w** | `96, 95, 98, 94, 93` |
| L11 | KT 3.3: Gorbachev's 'New Thinking' & Summits, 1985–89 | **476w** | `93, 96, 92, 98, 97` |
| L12 | KT 3.4: Collapse of Eastern Europe, Berlin Wall & USSR, 1989–91 | 504w | `103, 111, 93, 101, 96` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Edexcel Prompt & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018–22 Q1 | Consequences: Fall of Berlin Wall; Cuban Revolution; Collapse of USSR; Gorbachev's 'new thinking' | `L12 B2–B5`; `L6 B1`; `L11 B2`+`L12 B1` | **GREEN** | — |
| **2023 Q1** | **Consequence: Détente in the 1970s** | Whole `L9` = **464w** (shortest Paper 2 lesson; thin on concrete opposition/trade consequences) | **AMBER (A10)** | **$0.00 TTS:** Enrich `L9` `exam_practice` & `mock_exam_bank_cold_war.js` with concrete Basket-3 / economic / arms-race outcomes |
| 2024 Q1 / 2025 Q1(a) | Consequence: Prague Spring (1968) / Soviet invasion of Czechoslovakia (1968) | `L7` (518w) + `L8` (491w) | **GREEN** | — |
| **2025 Q1(b)** | **Consequence: Strategic Defence Initiative (1983) for superpower relations** | `L10 B5` (**93w**) — tight on *1983–87 bridge to Gorbachev/Reykjavik* | **AMBER (A12)** | **$0.00 TTS:** Cross-link `L10 B5` ↔ `L11 B1,B3` in `exam_practice` WAGOLL |
| 2019 Q2 | Narrative: Hungarian Uprising 1956 (`Imre Nagy`, `Soviet tanks`) | `L4 B1–B5` (504w) | **GREEN** | — |
| **2020 Q2 (Nov)** | **Narrative: Cuban Missile Crisis 1962 (`nuclear missile sites in Cuba`, `Kennedy's television address`)** | `L6 B3–B4` (213w); **exact phrases `"missile sites"` & `"television address"` absent (`narr:0`)**; `B3` compresses U-2 + ExComm + TV + quarantine + turnaround into 102w | **AMBER (A7)** | **$0.00 TTS:** Add explicit phrasing in `exam_practice` / `L6` quiz; widen `B3` during future refresh |
| 2023 Q2 | Narrative: US-Soviet relations 1945–47 (`Yalta Conference`, `Cominform 1947`) | `L1 B3–B5` + `L2 B1–B5` | **GREEN** | — |
| 2024 Q2 | Narrative: Collapse of Soviet control of Eastern Europe 1985–91 (`new thinking`, `end of Warsaw Pact`) | `L11 B2,B5` + `L12 B1–B5` | **GREEN** | — |
| **2025 Q2** | **Narrative: US-Soviet relations 1941–45 (`the Grand Alliance`, `Potsdam Conference`)** | `L1 B1–B4` (430w); **`1941–43` very thin** — zero *Operation Barbarossa*, *Lend-Lease* (lives only in `key_individuals`!), *Atlantic Charter*, or *Stalingrad/Kursk* in prose | **AMBER (A4)** | **$0.00 TTS:** Build rich 1941–45 model answer in `mock_exam_bank_cold_war.js`; candidate for 2-sentence `L1 B1` refresh |
| 2018 Q3a | Importance: Atomic bomb 1945–49 | `L1 B5` (116w) | **GREEN** | — |
| **2018 Q3b** | **Importance: Bay of Pigs incident (1961)** | **~55w half-block** `L6 B2 [2.1]` (shared with missile deployment) | **AMBER (A6)** | **$0.00 TTS:** Add 8m model linking CIA humiliation → Castro's Marxist declaration → Soviet missile motive → Kennedy toughening at Vienna |
| 2018 Q3c | Importance: Brezhnev Doctrine for Czechoslovakia | `L8 B3–B4` (196w) | **GREEN** | — |
| **2019 Q3a** | **Importance: Potsdam Conference (1945)** | `L1 B4` (**98w** — slightly light on Germany reparations/economy & Polish arrest tensions) | **AMBER (A8)** | **$0.00 TTS:** Strengthen `exam_practice` WAGOLL using `L1 Source D` (Truman diary) |
| 2019 Q3b–c | Importance: Refugee problem Berlin 1958–61; Second Cold War | `L5 B1`+`B3–B4`; `L10 B4–B5` | **GREEN** | — |
| 2020 Q3a | Importance: NATO (1949) | `L3 B3,B5` (196w) | **GREEN** | — |
| **2020 Q3b** | **Importance: Summit meetings 1959–61** | **Geneva 1959 gets 8 words** in `L5 B2` (*"zero deal at Geneva"*) | **AMBER (A9)** | **$0.00 TTS:** Add 4-row Summit Table inside `L5` `exam_practice` / notes (Geneva, Camp David, Paris, Vienna) |
| 2020 Q3c | Importance: Soviet invasion of Afghanistan (1979) | `L10 B1–B2` (191w — solid core) | **GREEN** | — |
| 2021 Q3a–b | Importance: Berlin Crisis 1948–49; Prague Spring | `L3 B1–B4`; `L7 B1–B5` | **GREEN** | — |
| **2022 Q3** | **Importance: Marshall Plan (1947)** | `L2 B4` (**94w** — no UK/France share, no Molotov Plan contrast, no recovery stats) | **AMBER (A5)** | **$0.00 TTS:** Enrich `L2` `exam_practice` WAGOLL & `mock_exam_bank_cold_war.js` |
| 2024 Q3a | Importance: Yalta Conference (Feb 1945) | `L1 B3` (108w) | **GREEN** | — |
| **2024 Q3b** | **Importance: Khrushchev's Berlin ultimatum (1958)** | **~45w half-block** `L5 B1 [1.2]`! | **AMBER (A2)** | **$0.00 TTS:** Urgent 8m model linking 1958 Ultimatum → 1959–61 summits → U-2 → Vienna → Berlin Wall |
| **2024 Q3c** | **Importance: SALT 1 (1972)** | `L9 B2` (**93w** — zero exact launcher caps / freeze figures!) | **AMBER (A11)** | **$0.00 TTS:** Add exact ICBM/SLBM freeze figures & ABM Treaty note to `L9 Source B` / model |
| **2025 Q3a** | **Importance: Comecon (1949) for development of Cold War** | **~48w half-block** `L2 B5 [5.2]` *(highest-priority Cold War AMBER!)* | **AMBER (A1)** | **$0.00 TTS** now (add member states, central planning, Soviet trade lock-in vs Marshall Plan to `L2` model) + **priority prose expansion** on refresh |
| **2025 Q3b** | **Importance: Attempts at nuclear arms control, 1963–68** | `L6 B5` (**95w** — LTBT 1963, Outer Space Treaty 1967, & NPT 1968 **crammed into 2 sentences**!) | **AMBER (A3)** | **$0.00 TTS** now (3-treaty comparison table + terms in `L6` `exam_practice` / `Source E`) + **priority prose expansion** on refresh |
| 2025 Q3c | Importance: Fall of the Berlin Wall (1989) | `L12 B2–B3` (204w — strong narrative; light on Cold War end symbolism) | **GREEN** | — |

---

### 3.3 `cme_new` — Option P5 (`1HI0/P5`)
- **Spec file:** [`paper2_p5_middle_east.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper2_p5_middle_east.json) (27 topics / 89 word-lock clauses, **0 gaps**)
- **Structure:** 13 lessons (`lesson_0` prequel `633w` non-examined + 12 examined `6,985w`), 65 blocks, **7,618w** (avg **586w/L**, **117w/B**, range `106–132w`, **0 blocks `<95w`**)
- **Mocks / Key Individuals:** 9 mocks, 27 dossiers

#### Lesson Word-Count Profile
| Lesson | Title | Words | Block Breakdown (`B1–B5`) |
|---|---|---:|---|
| L0 *(prequel)* | KT 1.0: Imperial Promises & British Mandate, 1915–39 | 633w | `129, 123, 124, 125, 132` |
| L1 | KT 1.1: End of the British Mandate, 1945–47 | 594w | `122, 116, 113, 119, 124` |
| L2 | KT 1.2: Creation of Israel & 1948–49 War | 577w | `112, 114, 125, 114, 112` |
| L3 | KT 1.3: Nasser and the Suez Crisis, 1955–57 | 579w | `113, 112, 122, 115, 117` |
| L4 | KT 2.1: Rising Tensions: Water & Border Raids, 1964–67 | 565w | `114, 112, 110, 114, 115` |
| L5 | KT 2.2: The Six-Day War, May–June 1967 | 580w | `117, 113, 112, 120, 118` |
| L6 | KT 2.3: Occupied Territories & UN Resolution 242 | 574w | `113, 111, 116, 119, 115` |
| L7 | KT 2.4: The PLO, Black September & Munich, 1968–72 | 563w | `111, 114, 110, 118, 110` |
| L8 | KT 2.5: War of Attrition & Yom Kippur War, 1969–73 | 564w | `113, 115, 113, 114, 109` |
| L9 | KT 3.1: Shuttle Diplomacy to Camp David, 1974–81 | 585w | `120, 119, 115, 115, 116` |
| L10 | KT 3.2: PLO in Lebanon & 1982 Invasion, 1974–85 | 629w | `129, 127, 128, 121, 124` |
| L11 | KT 3.3: Occupied Territories, First Intifada & 1988 UN Speech | 608w | `118, 123, 119, 128, 120` |
| L12 | KT 3.4: Superpower Shifts, Oslo Accords & Oslo II, 1989–95 | 567w | `115, 106, 113, 121, 112` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Edexcel Prompt & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018–24 Q1 | Consequences: 1948–49 territorial changes; Oslo Accords (1993); First Intifada; Syria & Fatah (1964–67); Munich (1972); Sadat's 1977 visit | Dedicated full blocks across `L2`, `L4`, `L7`, `L9`, `L11`, `L12` | **GREEN** | — |
| 2025 Q1(a) | Consequence: Exodus incident (1947) | `L1 B5` (124w) | **GREEN** | — |
| 2025 Q1(b) | Consequence: Armistice agreements (1949) | `L2 B4` (114w) | **GREEN** | — |
| Sample Q1 | King David Hotel bombing (1946); Suez Canal dispute (1967–73) | `L1 B3` (113w); `L6 B5` (115w) | **GREEN** | — |
| 2018 Q2 | Narrative: Egypt-Israel 1973–77 (`Yom Kippur War`, `Sadat's visit`) | `L8 B5` + `L9 B1–B2` (348w) | **GREEN** | — |
| 2019 Q2 | Narrative: Suez Crisis 1956 (`Aswan High Dam`, `United Nations`) | `L3 B3–B5` (354w) | **GREEN** | — |
| 2020 Q2 | Narrative: Palestinian issue 1970–72 (`PFLP hijacks`, `Munich Olympics`) | `L7 B2–B5` (452w) | **GREEN** | — |
| 2022 Q2 | Narrative: Israel-Palestinian negotiations 1993–95 (`Arafat`, `Oslo II`) | `L12 B2–B5` (452w) | **GREEN** | — |
| **2023 Q2** | **Narrative: Developments in Israel, 1949–54 (`territory`, `IDF`)** | `L2 B4–B5` (226w) + `L2 B2` (1948 IDF); **missing 1951–54 border security / *fedayeen* raids & Qibya (1953) bridge** before `L3` starts in 1954 | **AMBER (A1)** | **$0.00 TTS:** Add explicit 1949–54 narrative model linking Green Line, Law of Return, *ma'abarot*, IDF reserves & early border raids (`exam_practice` / `mock_exam_bank_p1_p2.js`) |
| **2024 Q2** | **Narrative: Relations between Israel and Egypt, 1949–56 (`the abdication of King Farouk of Egypt (1952)`, `the Suez Canal`)** | **`King Farouk` = `narr: 0`** *(only 1 quiz explanation + 4 distractors!)*; **`Free Officers` = `narr: 0`**; `L3 B1` jumps straight to *"In 1954, ambitious colonel Gamal Abdel Nasser took power..."* | **RED (R1)** | **Immediate `$0.00 TTS`:** Add King Farouk & July 1952 Free Officers Revolution to `key_individuals` (Nasser card) + `L3` `exam_practice` model + `L3` Layer 3 context. **Future 1-block delta TTS:** Insert 1–2 sentences at start of `L3 B1` covering Farouk's abdication (1952) & Naguib → Nasser (1954) |
| 2025 Q2 | Narrative: PLO in Lebanon 1970–82 (`expulsion from Jordan 1970`, `Operation Peace for Galilee 1982`) | `L7 B3` (110w) + `L10 B2–B4` (376w) | **GREEN** | — |
| 2018 Q3a–c | Importance: Nasser (Arab world); Occupied territories; End of Cold War | `L3 B1–B5`; `L6 B1–B5`; `L12 B1` (115w — minor note: no Soviet Jewish immigration wave) | **GREEN** | — |
| **2019 Q3a** | **Importance: IDF for protection of new state of Israel** | **~65w split** across `L2 B2 [2.2]` & `L2 B5 [5.1]` | **AMBER (A2)** | **$0.00 TTS:** Add 8m model linking unified command, conscription/reserves, border settlements & reprisal doctrine |
| **2019 Q3b** | **Importance: USSR and USA for outbreak of Six-Day War (1967)** | False Soviet warning + Johnson failing naval convoy (`L5 B1–B2`, ~2 sentences each; omits Vietnam distraction & Soviet arms build-up) | **AMBER (A3)** | **$0.00 TTS:** Strengthen `L5` `exam_practice` WAGOLL comparing superpower roles |
| 2019 Q3c | Importance: PLO activities in Lebanon (1970–82) | `L10 B2–B5` (500w) | **GREEN** | — |
| 2020 Q3a–c | Importance: UN Res 181; Law of Return; Kissinger's shuttle diplomacy | `L1 B5`; `L2 B5`; `L9 B1` | **GREEN** | — |
| 2022 Q3a–c | Importance: 1948–49 territorial changes; PFLP hijacks; Yom Kippur War | `L2 B3–B4`; `L7 B2`; `L8 B5`+`L9 B1–B2` | **GREEN** | — |
| 2023 Q3a–c | Importance: Conflicting interests; Oil crisis 1973–74; Lebanon invasion 1982 | `L1 B1–B5`; `L8 B5`+`L9 B1`; `L10 B3–B5` | **GREEN** | — |
| 2024 Q3a–c | Importance: End of Mandate 1948; UN Res 242; Arafat renouncing terrorism 1988 | `L1 B1–B5`; `L6 B3`; `L11 B4–B5` | **GREEN** | — |
| **2025 Q3a** | **Importance: Nasser for tension in Middle East, 1955–63** | Strong on 1955–58 (`L3`); **zero `1958–63` coverage** (UAR collapse 1961, Yemen war 1962, radio rivalry) | **AMBER (A4)** | **$0.00 TTS:** Add 1958–63 timeline bridge in `L3`/`L4` `exam_practice` & Nasser dossier |
| 2025 Q3b | Importance: Six-Day War (1967) for Israel's security | `L5 B4–B5` + `L6 B1,B4–B5` | **GREEN** | — |
| **2025 Q3c** | **Importance: Israel-Jordan peace treaty (1994)** | **~60w half-block** `L12 B4 [4.1]` (shared with Oslo II) | **AMBER (A5)** | **$0.00 TTS:** Add 8m model detailing Arava border/water clauses, King Hussein's motives & post-1994 peace limits |
| **Spec KT1.2** | **US aid to Israel, 1949–54** *(internal mock/spec item)* | **1 clause** in `L2 B5` (*"$100m Export-Import Bank loan"*) | **AMBER (A6)** | **$0.00 TTS:** Follow `exam-specification-word-lock-engine` warning — keep mock model strictly grounded in economic survival vs frontier settlements (no untaught Tripartite Declaration!) |

---

### 3.4 `anglo_saxon_norman` — Option B1 (`1HI0/B1`)
- **Spec file:** [`paper2_b1_anglo_saxon_norman.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper2_b1_anglo_saxon_norman.json) (27 topics / 106 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **6,381w** (avg **532w/L**, **106w/B**, range `87–119w`, **3 blocks `<95w`**)
- **Mocks / Key Individuals:** 4 mocks, 14 dossiers

#### Lesson Word-Count Profile
| Lesson | Title | Words | Block Breakdown (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Anglo-Saxon Society, Economy & Earldoms, c1060 | 553w | `112, 108, 108, 112, 113` |
| L2 | KT 1.2: House of Godwin, Tostig's Exile & 1066 Crisis | 562w | `113, 119, 107, 107, 116` |
| L3 | KT 1.3: Rival Claimants, Gate Fulford & Stamford Bridge | 553w | `112, 116, 116, 107, 102` |
| L4 | KT 1.4: Battle of Hastings & March on London, 1066 | 569w | `114, 112, 116, 112, 115` |
| L5 | KT 2.1: Submission, Marcher Earldoms & Castles, 1066–68 | 548w | `100, 109, 111, 116, 112` |
| L6 | KT 2.2: Anglo-Saxon Resistance, 1068–71 | 533w | `111, 110, 104, 107, 101` |
| L7 | KT 2.3: Harrying of the North & Landownership Changes | 509w | `107, 98, 111, 98, 95` |
| L8 | KT 2.4: Revolt of the Earls (1075) & Waltheof | 517w | `103, 105, 105, 103, 101` |
| L9 | KT 3.1: Feudal System, Tenants-in-Chief & Government | 499w | `100, 106, 99, 100, 94` |
| L10 | KT 3.2: Lanfranc's Church Reforms & Norman Aristocracy | 500w | `103, 97, 100, 95, 105` |
| L11 | KT 3.3: Forest Laws, Sheriff & Domesday Book, 1086 | 501w | `98, 94, 103, 104, 102` |
| L12 | KT 3.4: William I, Robert Curthose & 1087–88 Succession | 537w | `87, 112, 113, 112, 113` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Edexcel Prompt & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2019–25 Q1 | Features: Castles (2019, 2025); Marcher earldoms (2021); Aristocracy (2022); Bishop Odo (2023); Anglo-Saxon govt (2024) | All covered cleanly across `L1`, `L5`, `L10` | **GREEN** | — |
| 2019 Q2 | Explain why: Succession crisis 1066 (`The Witan`, `William of Normandy`) | `L2 B5` + `L3 B1–B2` (344w) | **GREEN** | — |
| 2021 Q2 (Nov) | Explain why: Harold won Stamford Bridge (`Gate Fulford`, `housecarls`) | `L3 B3–B4` (223w) | **GREEN** | — |
| **2022 Q2** | **Explain why: Uprising against Tostig in 1065 (`Northumbrian thegns` / `Northumbria`, `taxation`)** | Single **107w** block `L2 B4` (Gospatric, Gamal, geld tax, Scottish raids all present, tight for 12m causation) | **AMBER (A2)** | **$0.00 TTS:** Add 12m PEEL model covering southern outsider + Danelaw law + tax + murders + Harold's neutrality |
| 2023 Q2 | Explain why: Harrying of the North 1069–70 (`The Danes`, `York`) | `L7 B1–B2` + `L6 B3` (309w) | **GREEN** | — |
| 2024 Q2 | Explain why: Normans built so many castles (`border with Wales`, `rebellions`) | `L5 B3–B5` + `L6 B1–B2` | **GREEN** | — |
| 2025 Q2 | Explain why: William won Hastings (`march from Stamford Bridge`, `archers`) | `L3 B5` + `L4 B1–B4` (556w) | **GREEN** | — |
| 2019 Q3/4 | 16m: Revolt of the Earls 1075 (`Danish fleet`, `Waltheof`) | `L8 B1–B3` (313w) | **GREEN** | — |
| **2021 Q3 (Nov)** | **16m: Loss of land main reason for Edwin & Morcar 1068 (`earldoms`, `taxation`)** | Single **110w** block `L6 B2`; **`taxation` sits in `L6 B1` / `L5 B2`** rather than `L6 B2` | **AMBER (A3)** | **$0.00 TTS:** Add 16m model linking shrinking earldoms, broken marriage, castling, and heavy geld taxation |
| **2021 Q4 (Nov)** | **16m: Major changes to society and economy (`trade`, `village life`)** *(Spec KT3.1!)* | **No dedicated post-1066 society/economy block** (`L9 B2 [2.2]` covers ceorls→villeins; `L1 B5` covers *pre*-1066 economy; **post-1066 Scandinavian→Norman trade shift & urban change absent!**) | **AMBER (A1)** | **$0.00 TTS** now (add continuity-vs-change comparison table + 16m model in `L9` / `mock_exam_bank_anglo_saxon_norman.js`) + candidate for dedicated prose addition on refresh |
| 2022 Q3/4 | 16m: Norman govt very similar to Anglo-Saxon govt | `L9 B3–B5` (293w) | **GREEN** | — |
| **2023 Q3/4** | **16m: Hastings (`Harold's march`, `Norman preparations`)** | Tactics strong; **logistics/preparations in Normandy thin** (`L3 B5` fleet count only — no ship-building/flat-pack castle/horse-ferry prep) | **AMBER (A4)** | **$0.00 TTS:** Enrich `L3 Source A` (Bayeux Scene 35 fleet building) context note + 16m model |
| 2023 Q3/4 | 16m: Hardship of Norman 'forests' | `L11 B1–B2` (192w) | **GREEN** | — |
| 2025 Q3 | 16m: Anglo-Saxon rebellions 1068–71 failed due to lack of foreign support (`Harrying`, `The Danes`) | `L6 B3–B5` + `L7 B1–B2` (517w) | **GREEN** | — |
| 2025 Q4 | 16m: Domesday Book significance — raising money | `L11 B3–B5` (309w) | **GREEN** | — |

---

### 3.5 `richard_and_john` — Option B2 (`1HI0/B2`)
- **Spec file:** [`paper2_b2_richard_and_john.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper2_b2_richard_and_john.json) (31 topics / 99 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **6,477w** (avg **540w/L**, **108w/B**, range **`73`–135w**, **6 blocks `<95w`**)
- **Mocks / Key Individuals:** 4 mocks, 16 dossiers

#### Lesson Word-Count Profile
| Lesson | Title | Words | Block Breakdown (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Feudal System & Role of the Church | 595w | `135, 116, 115, 115, 114` |
| L2 | KT 1.2: Kingship, Richard I & King John's Succession | 581w | `122, 117, 107, 117, 118` |
| L3 | KT 1.3: Royal Government, Sheriffs & Crown Finances | 559w | `115, 103, 115, 115, 111` |
| L4 | KT 1.4: Countryside, Towns & Jews in Medieval England | 617w | `121, 120, 122, 129, 125` |
| L5 | KT 2.1: Concept of Crusade & England's Crusading Army | 504w | `104, 108, 100, 92, 100` |
| L6 | KT 2.2: Richard I, Saladin & Third Crusade, 1189–92 | 532w | `107, 108, 103, 107, 107` |
| L7 | KT 2.3: Richard's Capture, Ransom & Aftermath, 1192–94 | 560w | `113, 113, 112, 112, 110` |
| L8 | KT 2.4: Chateau Gaillard & Loss of Normandy, 1194–1204 | 567w | `121, 108, 109, 125, 104` |
| L9 | KT 3.1: King John, Pope Innocent III & Interdict, 1205–13 | **485w** | `95, 97, 98, 103, 92` |
| L10 | KT 3.2: Worsening Relations, Fines & Rebellion, 1204–15 | 513w | `104, 96, 106, 101, 106` |
| L11 | KT 3.3: Magna Carta, Runnymede & First Barons' War | **492w** | `105, 93, 99, 90, 105` |
| L12 | KT 3.4: John's Death, 1216 Succession & William Marshal | **472w** | `101, 98, **73**, 94, 106` *(min Paper 2 block!)* |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Edexcel Prompt & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018–24 Q1 | Features: Towns (2018); Magna Carta (2019); Revenues (2020); Pogroms (2021); Interdict (2022); Rochester (2023); Feudal system (2024) | All covered cleanly across `L1`, `L3`, `L4`, `L9`, `L11` | **GREEN** | Update KT3.3/3.4 `exam_practice` from `"Describe two..."` to 2025 Q1(a)/(b) split |
| 2019 Q2 | Explain why: John, not Arthur, became king 1199 (`Richard's choice`, `William Marshal`) | `L2 B4` (117w) | **GREEN** | — |
| **2020 Q2 (Nov)** | **Explain why: Normandy was lost in 1204 (`the Lusignan family`, `castles of Normandy`)** | **`the Lusignan family` absent from `L8 B1`** (`Lusignan` only appears as `Guy of Lusignan` in Palestine `L6 B2`!). `L8 B1` names Isabella of Angoulême without explaining her betrothal to **Hugh IX of Lusignan** & his feudal appeal to Philip II | **RED (R2)** | **Immediate `$0.00 TTS`:** Add Lusignan appeal note to `L8` `exam_practice` model + `mock_exam_bank_richard_and_john.js`. **Future 1-block delta TTS:** Add 1 clause to `L8 B1` naming Hugh IX of Lusignan |
| 2021 Q2 (Nov) | Explain why: Richard won Arsuf 1191 (`marching formation`, `Saladin's horse archers`) | `L6 B3` (103w — tight box, crossbows, horse archers) | **GREEN** | — |
| 2022 Q2 | Explain why: Little opposition to Richard 1189 (`coronation`, `William Marshal`) | `L2 B2` (117w) | **GREEN** | — |
| **2024 Q2** | **Explain why: Church was important in people's lives, 1189–1216 (`the parish priest`, `church courts`)** | **`church courts` = `narr: 0`** *(lives only in `vocab`, `Source E` caption, and `quiz` — absent from `L1 B5` 114w prose! Also omits tithes/charity/education/sanctuary/benefit of clergy)* | **RED (R1)** | **Immediate `$0.00 TTS`:** Build 12m model referencing `L1` `vocab` + `Source E` (Wells Cathedral chapter house) in `exam_practice` & `mock_exam_bank_richard_and_john.js`. **Future 1-block delta TTS:** Fold `church courts` + tithes/charity into `L1 B5` |
| **Sample Q2** | **Explain why: Interdict impacted everyday lives (`burials`, `Holy Days`)** | **`Holy Days` = `narr: 0`, `totalJSON: 0`!** (`burials`, weddings, Mass all in `L9 B2`, 97w) | **AMBER (A1)** | **$0.00 TTS:** Add `Holy Days` / festival ban impact to `L9 Source A` context & `exam_practice` model |
| Sample Q2 | Explain why: Richard failed to recapture Jerusalem (`food supplies`, `Saladin`) | `L6 B4` (107w) | **GREEN** | — |
| 2018 Q3/4 | 16m: Richard's leadership & Jerusalem; Prince Louis's invasion | `L6 B4–B5`; `L11 B5`+`L12 B1,B5` | **GREEN** | — |
| 2019 Q3/4 | 16m: Joining crusading army; Worsening baron relations 1209–14 | `L5 B1–B4`; `L10 B1–B4` | **GREEN** | — |
| **2020 Q3/4** | **16m: Succession problem on John's death 1216** | `L12 B3` = **73w** *(shortest block across ALL 7 Paper 2 units!)* — light on rival factions/Westminster control | **AMBER (A6)** | **$0.00 TTS:** Expand `L12` 16m WAGOLL covering child-king vulnerability vs Louis's baronial base |
| 2021 Q3/4 | 16m: Knight service; Innocent III & John's unpopularity | `L1 B2–B4`; `L9 B1–B5` | **GREEN** | — |
| **2022 Q3** | **16m: Capture 1192 → loss of Normandy (`Gisors`, `Hubert Walter`)** | `Gisors` only grazed in `L8 B1–B2` (omits 1193–94 Vexin concessions while John plotted with Philip!) | **AMBER (A3)** | **$0.00 TTS:** Add 1193–94 Gisors/Vexin explanation to `L7`/`L8` `exam_practice` model |
| 2022 Q4 | 16m: John's financial demands 1205–15 (`1207 thirteenth`, `William de Braose`) | `L3 B5` + `L10 B1–B2` | **GREEN** | — |
| 2023 Q3 | 16m: Similarities in raising money (Richard vs John) (`scutage`, `1207 tax`) | `L3 B3–B5` + `L7 B4` + `L10 B1` | **GREEN** | — |
| **2023 Q4** | **16m: Third Crusade motives (`plunder`, `forgiveness of sins`)** | `L5 B4` (**92w** — focuses on indulgences/debt freeze/wages; **`plunder`/land gains omitted**) | **AMBER (A4)** | **$0.00 TTS:** Add plunder/Outremer land motive to `L5` 16m model |
| **2024 Q3/4** | **16m: Treaty of Jaffa (1192) main achievement (`pilgrim traffic`, `Jerusalem`)** | Single **107w** block `L6 B5` (concise on truce/coast/pilgrims; thin on Outremer survival & Saladin stalemate) | **AMBER (A5)** | **$0.00 TTS:** Deepen `L6` 16m model weighing Jaffa against Acre & Arsuf |
| **2025 Q3/4** | **16m: Support from Philip II securing John's throne (`peace treaty / Le Goulet 1200`, `Prince Arthur`)** | `Le Goulet` = **1 sentence in `L8 B1`**, disconnected from `L2 B4` — omits *Philip formally abandoning Arthur's claim in May 1200!* | **AMBER (A2)** | **$0.00 TTS:** Add cross-lesson 16m model in `L2` + `mock_exam_bank_richard_and_john.js` linking Le Goulet (1200) to Arthur's defeat |

---

### 3.6 `henry_viii_ministers` — Option B3 (`1HI0/B3`)
- **Spec file:** [`paper2_b3_henry_viii_ministers.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper2_b3_henry_viii_ministers.json) (30 topics / 95 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **6,832w** (avg **569w/L**, **114w/B**, range `98–133w`, **0 blocks `<95w`**)
- **Mocks / Key Individuals:** 4 mocks, 16 dossiers

#### Lesson Word-Count Profile
| Lesson | Title | Words | Block Breakdown (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Tudor England in 1509 & Young Henry VIII | 566w | `119, 110, 115, 115, 107` |
| L2 | KT 1.2: Wolsey's Rise, Domestic Reforms & Amicable Grant | 560w | `109, 105, 117, 109, 120` |
| L3 | KT 1.3: Wolsey's Foreign Policy, 1513–29 | 572w | `111, 107, 111, 120, 123` |
| L4 | KT 1.4: Catherine, Succession, Annulment & Wolsey's Fall | 583w | `115, 109, 109, 124, 126` |
| L5 | KT 2.1: Cromwell's Rise, Annulment & Chief Minister | 546w | `100, 102, 122, 108, 114` |
| L6 | KT 2.2: Fall of Anne Boleyn, Jane Seymour & Prince Edward | 543w | `123, 98, 100, 107, 115` |
| L7 | KT 2.3: Cromwell and Government, 1534–40 | 552w | `119, 104, 102, 112, 115` |
| L8 | KT 2.4: Cleves Marriage, Norfolk & Fall of Cromwell | 575w | `122, 108, 126, 112, 107` |
| L9 | KT 3.1: Break with Rome, Oaths & Treason Laws, 1521–34 | 557w | `121, 110, 108, 113, 105` |
| L10 | KT 3.2: Opposition & Impact — Barton, Fisher, More, Cranmer | 607w | `133, 124, 126, 107, 117` |
| L11 | KT 3.3: Dissolution of the Monasteries, 1535–40 | 557w | `111, 112, 112, 115, 107` |
| L12 | KT 3.4: Pilgrimage of Grace, 1536–37 | 614w | `121, 128, 130, 128, 107` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Edexcel Prompt & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018–23 Q1 | Features: Eltham (2018); Elizabeth Barton (2019); Society 1509 (2020); Jane Seymour (2021); Cloth of Gold (2022); Govt 1509 (2023) | All dedicated blocks `100–133w` | **GREEN** | Update `exam_practice` 1(a)/(b) to test 2 distinct topics |
| 2024 Q1 | Features: Henry VIII's aims as monarch | `L1 B4–B5` (good on fame/sovereignty; implicit on dynasty/heir) | **GREEN** | — |
| 2025 Q1(a) & 1(b) | Features: Eltham Ordinances; Oath of Succession (1534) | `L2 B4` (109w); `L9 B4` (113w) | **GREEN** | — |
| 2019 Q2 | Explain why: Annulment difficult 1527–29 (`Clement VII`, `Blackfriars 1529`) | `L4 B3–B4` (233w) | **GREEN** | — |
| 2020 Q2 (Nov) | Explain why: Dissolution (`inspection`, `Reformation`) | `L11 B2–B3` (224w) | **GREEN** | — |
| 2022 Q2 | Explain why: Govt reorganised 1534–40 (`Augmentations`, `Privy Council`) | `L7 B1–B4` (437w) | **GREEN** | — |
| 2023 Q2 | Explain why: Pilgrimage of Grace failed (`Norfolk`, `leadership`) | `L12 B3–B4` (258w) | **GREEN** | — |
| 2024 Q2 | Explain why: Wolsey chief minister by 1519 (`personality`, `Treaty of London`) | `L2 B1` + `L3 B2` (216w) | **GREEN** | — |
| **2025 Q2** | **Explain why: Henry VIII married Anne of Cleves in 1540 (`role of Thomas Cromwell`, `the Treaty of Toledo (1539)`)** | **`Treaty of Toledo` = `narr: 0`, `totalJSON: 0`!** *(Not even in `mock_exam_bank_henry_viii_ministers.js`!)* `L8 B1` jumps straight from June 1538 Truce of Nice to Dec 1538 Papal crusade call | **RED (R1)** | **Immediate `$0.00 TTS`:** Add Treaty of Toledo (Jan 1539 — Francis I & Charles V pact) to `L8` `exam_practice` 12m model + `mock_exam_bank_henry_viii_ministers.js` + `key_individuals` (Cromwell). **Future 1-block delta TTS:** Add 1 sentence to `L8 B1` |
| **2025 Q2 ctx** | **German Protestant alliance (`Schmalkaldic League`)** | `L8 B1` says *"German Protestant princes"* (`Schmalkaldic` = `narr: 0`, 3 hits outside prose) | **AMBER (A3)** | **$0.00 TTS:** Dual-label *"German Protestant princes (the Schmalkaldic League)"* in `L8` model/dossier; fold into same `L8 B1` refresh |
| 2018–19 Q3/4 | 16m: Wolsey rise; Cromwell govt; Cromwell fall; Dissolution | All rich multi-block lessons (`L2`, `L7`, `L8`, `L11`) | **GREEN** | — |
| **2020 Q3** | **16m: Wolsey's foreign policy (`Treaty of London`, `Perpetual Peace 1527`)** | `L3 B2` strong on 1518; **`Perpetual Peace` / `Treaty of Westminster (1527)` = `narr: 0`** (`L3 B5` omits it) | **AMBER (A1)** | **$0.00 TTS:** Add 1527 Treaty of Westminster (`Perpetual Peace`) row to `L3` foreign-policy timeline/model |
| 2020 Q4 | 16m: Anne Boleyn's execution | `L6 B1–B2` (221w) | **GREEN** | — |
| **2021 Q3** | **16m: Did Henry achieve all his aims as monarch by 1529?** | Evidence exists across `L1`, `L3`, `L4`, **no synthesis framing** weighing successes vs failures | **AMBER (A2)** | **$0.00 TTS:** Add balanced 1509–29 scorecard model to `mock_exam_bank_henry_viii_ministers.js` |
| 2021–24 Q3/4 | 16m: Pilgrimage of Grace; Wolsey's fall; Thomas More; Eltham/Privy Chamber/enclosures; Wolsey→Cromwell; Annulment→Break | All multi-block **GREEN** | **GREEN** | — |
| 2025 Q3 | 16m: Tudor dynasty secure main aim 1509–29 (`Catherine`, `Cloth of Gold`) | `L1 B3–B5` + `L3 B3` + `L4 B1` | **GREEN** | — |
| 2025 Q4 | 16m: Northern rebellion main result of dissolution (`Pilgrimage of Grace`, `shrines & relics`) | `L11 B4–B5` + `L10 B4` + `L12 B1–B5` | **GREEN** | — |

---

### 3.7 `eee` — Option B4 (`1HI0/B4`)
- **Spec file:** [`paper2_b4_early_elizabethan_england.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper2_b4_early_elizabethan_england.json) (26 topics / 79 word-lock clauses, **0 gaps**)
- **Structure:** 12 lessons, 60 blocks, **6,190w** (avg **516w/L**, **103w/B**, range `88–112w`, **2 blocks `<95w`**)
- **Mocks / Key Individuals:** 9 mocks, 31 dossiers

#### Lesson Word-Count Profile
| Lesson | Title | Words | Block Breakdown (`B1–B5`) |
|---|---|---:|---|
| L1 | KT 1.1: Situation on Elizabeth's Accession, 1558 | 542w | `109, 112, 110, 102, 109` |
| L2 | KT 1.2: The 'Settlement' of Religion, 1559 | 520w | `106, 107, 107, 95, 105` |
| L3 | KT 1.3: Challenge to the Religious Settlement | 528w | `103, 111, 104, 104, 106` |
| L4 | KT 1.4: Problem of Mary, Queen of Scots, 1568–69 | 501w | `103, 100, 101, 98, 99` |
| L5 | KT 2.1: Plots and Revolts at Home, 1569–87 | 553w | `112, 112, 111, 110, 108` |
| L6 | KT 2.2: Relations with Spain, 1569–85 | 530w | `109, 109, 103, 104, 105` |
| L7 | KT 2.3: Outbreak of War with Spain, 1585–88 | 518w | `105, 108, 106, 101, 98` |
| L8 | KT 2.4: The Spanish Armada, 1588 | 520w | `106, 111, 107, 96, 100` |
| L9 | KT 3.1: Education and Leisure, 1558–88 | 511w | `103, 101, 99, 105, 103` |
| L10 | KT 3.2: Problem of the Poor & Vagabondage | **481w** | `97, 97, 97, 97, 93` |
| L11 | KT 3.3: Exploration & Voyages of Discovery | **490w** | `101, 96, 103, 102, 88` |
| L12 | KT 3.4: Raleigh & Colonisation of Virginia | 496w | `96, 95, 98, 103, 104` |

#### Past-Paper Stress Test Matrix (2018–2025)
| Year / Q | Edexcel Prompt & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018–24 Q1 | Features: Settlement (2018); Theatre (2019); Role of Church (2020); Babington (2021); Netherlands (2022); Government (2023); Education (2024) | All dedicated blocks, model Q1(a)/(b) already split cleanly! | **GREEN** | — |
| 2018 Q2 | Explain why: Exploration increased (`navigational instruments`, `Drake`) | `L11 B1–B4` (401w) | **GREEN** | — |
| 2019 Q2 | Explain why: First Virginia colony failed (`Algonquians`, `The Tiger`) | `L12 B2–B4` (296w) | **GREEN** | — |
| **2020 Q2 (Nov)** | **Explain why: Puritans challenged Settlement (`vestments`, `Act of Uniformity`)** | `L3 B1–B2` (214w) teaches *surplice/square cap/Book of Advertisements* thoroughly — **exact word `"vestments"` is `narr: 0`** *(114 hits in vocab/sources/quizzes!)* | **AMBER (A2)** | **$0.00 TTS:** Dual-label `"vestments (surplice & square cap)"` in `L3` `exam_practice` stems & quiz feedback (already clean in vocab!) |
| 2021–22 Q2 | Explain why: Insecure 1558–59 (`finances`, `France`); Poor treatment changed (`govt action`, `poor relief`) | `L1 B1,3,5` (328w); `L10 B3–B5` (287w) | **GREEN** | — |
| **2023 Q2** | **Explain why: Executed Mary, Queen of Scots 1587 (`Parliament`, `Babington Plot`)** | `L5 B4` Babington crystal clear; **`L5 B5` omits *Parliamentary pressure* for execution** (says only *"judges tried Mary... councillors dispatched warrant"*) | **AMBER (A1)** | **$0.00 TTS:** Add Parliament's autumn 1586 petition demand to `L5` `exam_practice` 12m model (`mock_exam_bank_p1_p2.js`) |
| 2024–25 Q2 | Explain why: Armada defeated (`Lord Howard`, `long-range gunnery`); Philip II breakdown (`religion`, `commercial rivalry`) | `L8 B1–B4` (420w); `L6 B1–B5` (530w) | **GREEN** | — |
| 2018–21 Q3/4 | 16m: Armada tactics; Poor attitudes; Catholic 1558–69; Drake; Mary threat; Education; Netherlands (`Nonsuch`, `Drake`) | All cleanly covered | **GREEN** | — |
| **2021 Q4 (Nov)** | **16m: Court vs towns/villages entertainment (`fencing`, `blood sports`)** | Single **105w** block `L9 B4` (hits fencing/real tennis/football/bear-baiting, concise for 16m comparison) | **AMBER (A4)** | **$0.00 TTS:** Add 16m comparison table (court vs town vs shared pastimes incl. theatre) |
| **2022 Q4** | **16m: Revolt of Northern Earls most serious domestic challenge** | Single **112w** block `L5 B1` (accurate & tight for 16m relative-threat essay) | **AMBER (A4)** | **$0.00 TTS:** Ensure `L5` 16m model weighs 1569 vs Ridolfi/Throckmorton/Babington |
| **2023 Q3** | **16m: Army to Netherlands 1585 (`Duke of Parma`, `Dutch Protestants`)** | `L7 B1–B3` (319w) — **missing `Treaty of Joinville (Dec 1584)`** in narrative *(present only in video `viewing_task`!)* | **AMBER (A3)** | **$0.00 TTS:** Cite Treaty of Joinville in `L7` `exam_practice` model & `Source A` context |
| 2023 Q4–2025 Q4 | 16m: Ships/nav (`galleon`, `Raleigh`); Catholics 1558–69; Roanoke (`Raleigh`, `lack of food`); Settlement stability (`Uniformity`, `papal bull`); Poverty (`enclosure`, `inflation`) | All **GREEN** — `eee` matches 2024–25 wording almost verbatim! | **GREEN** | — |

---

## 4. Prioritised Remediation Action Plan (Zero-TTS Now vs. Optional Future Delta TTS)

### Wave 1 — Immediate `$0.00 TTS` Content Patches (No Studio Audio Cost, No Prose Lock Broken)
1. **Close all 4 `RED` stimulus misses in `exam_practice`, `mock_exam_bank_*.js`, `sources`, and `key_individuals`:**
   - `henry_viii_ministers`: Add **Treaty of Toledo (Jan 1539)** (+ *Schmalkaldic League*) to `L8` `exam_practice` & `mock_exam_bank_henry_viii_ministers.js`.
   - `cme_new`: Add **King Farouk's abdication & July 1952 Free Officers coup** to Nasser's `key_individuals` dossier, `L3` `exam_practice`, and `mock_exam_bank_p1_p2.js`.
   - `richard_and_john`: Add **`church courts` (June 2024 Q2)** + **`Holy Days`** to `L1`/`L9` `exam_practice` & `mock_exam_bank_richard_and_john.js`, and **`the Lusignan family` (Nov 2020 Q2)** to `L8` `exam_practice`.
2. **Shore up the 4 highest-yield `AMBER` half-blocks (`gcse_cold_war`, `american_west`, `cme_new`, `eee`):**
   - `gcse_cold_war`: Dedicated 8m models for **Comecon (1949)**, **Berlin Ultimatum (1958)**, **1963–68 arms-control treaties table**, **1941–43 Grand Alliance**, **Bay of Pigs**, **SALT 1**, and **Marshall Plan**.
   - `american_west`: Dedicated models for **Cattle 1866–76 → Plains Indians**, **Timber Culture Act (1873)**, **Civil War → Settlement**, **1869–75 rail spread**, **McCoy / Goodnight-Loving**, and **Lincoln County War law-enforcement impact**.
   - `cme_new`: Models for **1949–54 Israel/fedayeen/Qibya**, **Nasser 1958–63 (UAR collapse)**, and **1994 Israel–Jordan Treaty**.
   - `eee` / `anglo_saxon_norman`: **Parliament's 1586 pressure on Mary**, **Treaty of Joinville (1584)**, **post-1066 trade & village-life table**.
3. **2025 Q1(a)/Q1(b) Exam-Practice Format Hygiene (`$0.00 TTS`):**
   - Split duplicate-topic Q1(a)/(b) pairs in `anglo_saxon_norman`, `richard_and_john`, and `henry_viii_ministers`, replace `"Describe two..."` in `richard_and_john` KT3.3–3.4, and ensure Period Studies consistently model `Q1(a)` + `Q1(b)` on **two distinct events**.

### Wave 2 — Optional Low-Cost Delta TTS Refresh (Estimated ~10–12 Individual Blocks Total)
Because `sync_unit_studio_media.mjs` uses per-block SHA-256 hashing (`audio_hashes.json`), only edited blocks ever re-voice:
1. **Priority 1 — Bug Fix (4 blocks, `american_west`):** Fix `L3 B1`, `L9 B1` (*"sulky ploughs"*), `L9 B2` (*"Their attack wiped out"*), and `L12 B4` (*"significance:"*).
2. **Priority 2 — 4 `RED` Stimulus Injections (4 blocks):**
   - `henry_viii_ministers` `L8 B1` (+ Treaty of Toledo 1539, Schmalkaldic League)
   - `cme_new` `L3 B1` (+ King Farouk 1952 abdication, Free Officers)
   - `richard_and_john` `L1 B5` (+ church courts, tithes/charity) & `L8 B1` (+ Hugh IX of Lusignan appeal)
3. **Priority 3 — Optional High-Yield Cold War Micro-Lift (3–4 blocks):**
   - `gcse_cold_war` `L2 B5` (Comecon), `L5 B1` (Berlin Ultimatum), `L6 B5` (LTBT/Outer Space/NPT detail), `L1 B1` (1941–43 Grand Alliance / Lend-Lease).

---

## 5. Post-Remediation Verification Log (23 December 2026)

All 4 `RED` missing-stimulus gaps, all `american_west` copy-paste prose glitches, all high-yield `AMBER` hotspots, targeted real 2018–2025 past-paper `exam_practice` additions (spec-locked stems + verbatim real past-paper prompts/stimuli), `henry_viii_ministers` mock bank alignment (`Treaty of Toledo`), delta Studio TTS audio, Cloudflare R2 audio & PDF uploads, and full `sync_unit.cjs` rebuilds have been completed and verified across all 7 live Edexcel `1HI0` Paper 2 units — keeping the 12-lesson structure (`13` incl. `lesson_0` prequel for `cme_new`).

### Policy & Infrastructure Upgrades
- **`.agents/AGENTS.md` §4.3:** Codified *Exam-Success Priority vs. Cosmetic Readability Lock (KS2, KS3 & GCSE)* — preserving Studio audio never blocks fixing genuine past-paper gaps, under-weight blocks, or prose/safeguarding errors, while keeping the ban on cosmetic FK/3+syl rewrites.
- **`scripts/extract_audio_timings.mjs`:** Updated `buildUnitLessonTimingsJson` to merge onto existing `timings.json`, preserving all R2-hosted unchanged block timings (`72/72` per 12-lesson unit, `78/78` for `cme_new`).
- **`scripts/sync_unit_studio_media.mjs`:** Added R2 manifest-aware cache checks (`data/r2_audio_sync_manifest.json`) in both visual-sheet and lesson-audio passes so offloaded units never re-synthesize unchanged blocks.
- **`scripts/audit_readability.cjs`:** Fixed plural US military proper-noun exemption `Medal of Honor` -> `Medals? of Honor`.

### Unit-by-Unit Execution Summary
| Unit | Delta Blocks Re-Voiced | Timings Preserved | R2 Audio Sync | Model Calibration | Spec Word-Lock | Off-Spec Stems | Readability | Do Now / Grounding | `sync_unit.cjs` |
|---|---:|---:|---|---|---|---|---|---|---|
| `american_west` (`P3`) | **7** (`L3 B1, L5 B3, L6 B2, L8 B1, L9 B1, L9 B2, L12 B4`) | `72/72` | `8` uploaded, `0` failed | **`46/46`** | `0` gaps | `0` | `0` violations | `PASS` | `PASS` (`314.4s`) |
| `richard_and_john` (`B2`) | **6** (`L1 B5, L2 B4, L5 B4, L8 B1, L9 B2, L12 B3`) | `72/72` | `7` uploaded, `0` failed | **`39/39`** | `0` gaps | `0` | `0` violations | `PASS` | `PASS` |
| `henry_viii_ministers` (`B3`) | **3** (`L1 B5, L3 B5, L8 B1`) + 7 trimmed enquiries | `72/72` | `4` uploaded, `0` failed | **`39/39`** | `0` gaps | `0` | `0` violations | `PASS` | `PASS` |
| `cme_new` (`P5`) | **4** (`lesson_2 B5, lesson_3 B1, lesson_3 B5, lesson_12 B4`) | `78/78` | `5` uploaded, `0` failed | **`44/44`** | `0` gaps | `0` | `0` violations | `PASS` | `PASS` |
| `gcse_cold_war` (`P4`) | **11** (+4 grounding re-takes: `L1 B1, L6 B2, L6 B3, L6 B5`) | `72/72` | `12` + `5` delta uploaded, `0` failed | **`50/50`** | `0` gaps | `0` | `0` violations | `PASS` | `PASS` |
| `anglo_saxon_norman` (`B1`) | **3** (`L2 B4, L6 B2, L9 B2`) | `72/72` | `4` uploaded, `0` failed | **`38/38`** | `0` gaps | `0` | `0` violations | `PASS` | `PASS` |
| `eee` (`B4`) | **3** (`lesson_1_3 B2, lesson_2_1 B5, lesson_2_2 B5`) + `L3 Q7` quiz sync | `72/72` | `4` uploaded, `0` failed | **`67/67`** | `0` gaps | `0` | `0` violations | `PASS` | `PASS` (`242.2s`) |

- **Totals:** **`37/425`** unique narrative blocks upgraded (`41` delta Studio TTS syntheses incl. `4` `gcse_cold_war` grounding re-takes; `~91%` of live Studio audio untouched), **`323/323`** calibrated model answers passing, **`31/31`** targeted RED/AMBER/typo assertions passing, **`226/226`** updated PDFs synced to Cloudflare R2 (`hrh-media`, `0` failed).
- **Pre-existing non-unit findings left untouched:** Unrelated dirty working-tree files outside the 7 Paper 2 units were excluded from staging.

### Archive-Readiness Addendum (23 December 2026 — `$0.00` TTS)
- **Visual Organisers (`concept_widget`):** Co-adapted and re-stamped `prose_hash` on all **16** stale Layer 2 organisers (`american_west` `L5.S3, L8.S3, L12.S4`; `richard_and_john` `L5.S4, L8.S5`; `henry_viii_ministers` `L3.S5`; `cme_new` `L3.S5`; `gcse_cold_war` `L1.S1, L2.S5, L5.S1, L6.S3`; `anglo_saxon_norman` `L2.S4, L2.S5, L6.S2, L6.S5, L9.S1`).
- **5-Ring Mind Maps:** Added `church courts` & `Hugh IX of Lusignan` to `data/mindmaps/richard_and_john.json` and `Treaty of Toledo (1539)` to `data/mindmaps/henry_viii_ministers.json` (plus `public/data/mindmaps/` mirrors). Both pass `audit_gcse_spec_word_lock.cjs --strict --include-mindmap` (`0` gaps).
- **28-Page Master Textbooks & Mirrors:** Fixed `render_cme_28page_master_textbook.cjs` p.1/p.28 Cover Legibility fonts to `>= 7.5pt` (`28/28` OPTIMAL), compiled `public/pdfs/cme_new_textbook.pdf`, `public/pdfs/eee_textbook.pdf`, and `public/pdfs/eee_textbook_UNIFIED.pdf` (`28/28` OPTIMAL), synced to Cloudflare R2 (`3 uploaded, 234 skipped, 0 failed`), and aligned all `public/data/*.json`, `units/*/data.js`, `public/units/*/data.js`, and `public/units/*/data.json` mirrors + `database.json`.
- **Freshness & Zero-TTS Lock:** `verify_unit_freshness.cjs` passes **7/7 100% FRESH (`0` stale artifacts)**; `audit_readability.cjs --strict` passes **`0` violations** across all 6 edited units; `sync_unit_studio_media.mjs --lessons-only --skip-tts` shows **`0` queued across all 7 units (`60/60`, `65/65` hash-matched)**. Rollback files in `temp_backups/*_pre_paper2_upgrade.json` and local delta MP3s retained pending live spot-check.

