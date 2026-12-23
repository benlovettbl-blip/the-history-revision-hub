# Pearson Edexcel GCSE (9–1) History Paper 1 — Past-Paper & Specification Depth Audit

> **Audit Scope & Lock:** Strictly **READ-ONLY** audit across all 4 live Pearson Edexcel `1HI0` Paper 1 units on HistoryStep (`edexcel_medicine`, `crime_punishment`, `warfare_british_society`, `migrants_britain`).
>
> **Universal Finished-Unit Narrative-Block Lock (`AGENTS.md` §4.3 & `exam-specification-word-lock-engine` Step 7):** All 4 units hold live Studio audio and print suites and pass `scripts/audit_gcse_spec_word_lock.cjs <unit> --strict` with **0 Narrative KT gaps | 0 Infographic KT gaps**. Zero curriculum files (`data/*.json`, `public/data/*.json`, `units/*/data.js`, audio, PDFs, or scripts) were modified, zero paid TTS was run, and no git commits or pushes were made. Every finding below isolates **genuine exam-answerability gaps, real past-paper stimulus misses, under-weight blocks (`<95w`), or concrete prose/factual hygiene defects** — never cosmetic Flesch-Kincaid or readability tweaks.

**Audit Date:** 23 December 2026  
**Baseline Commit:** `d5ebbb9d3`  
**Past-Paper Corpus:** Real Pearson Edexcel `1HI0` Paper 1 question stems, stimulus bullets, and Historic Environment source enquiries from **2018–2025** (noting `2020/2021` disrupted series / autumn papers, `June 2022` first sitting of Option 13 `Migrants in Britain`, and **June 2025** Issue 5 assessment updates).

---

## 1. Executive Dashboard — All 4 Live Paper 1 Units Ranked

Ranked from most exam-ready (`#1`) to highest remediation priority (`#4`):

| Rank | Unit (`Option` / `Code`) | Historic Environment | L / B / Words | Avg L / B | Min–Max B (`<95w`) | Spec Lock (`audit_gcse_spec_word_lock`) | Mocks / KIs / EP | RED | AMBER | Prose / Hygiene Flags | Status | Primary Fix Route |
|---:|---|---|---:|---:|---:|---|---:|---:|---:|---|---|---|
| **1** | [`migrants_britain`](file:///c:/Projects/the-history-revision-hub/data/migrants_britain.json) (`Opt 13` / `1HI0/13`) | Notting Hill, c1948–c1970 | 20 / 100 / 11,484w | 574.2w / 114.8w | 103–133w (`0`) | 166 clauses • **0 gaps** | 3 / 18 / 68 | **0** | **2** | 0 glitches (`<strong>` HTML; 4 benign n-gram echoes) | **GREEN** | **$0.00 TTS** minor alias polish (`CUKC`, `Justice Salmon`) |
| **2** | [`crime_punishment`](file:///c:/Projects/the-history-revision-hub/data/crime_punishment.json) (`Opt 10` / `1HI0/10`) | Whitechapel, c1870–c1900 | 20 / 100 / 10,711w | 535.5w / 107.1w | 84–129w (`15`) | 183 clauses • **0 gaps** | 4 / 22 / 52 | **1** | **6** | 0 glitches (`**` Markdown bold; 2 benign n-gram echoes) | **AMBER** *(1 RED stimulus word)* | **$0.00 TTS** immediately; **2-block delta TTS** for June 2025 Q4 `Reformation` + 2023 Q1 Whitechapel socialism |
| **3** | [`edexcel_medicine`](file:///c:/Projects/the-history-revision-hub/data/edexcel_medicine.json) (`Opt 11` / `1HI0/11`) | Western Front, 1914–18 | 26 / 130 / 12,156w | 467.5w / 93.5w | 80–107w (**`72`**) | 147 clauses • **0 gaps** | 3 / 36 / 70 | **2** | **9** | 1 Latin binomial (`*Yersinia pestis*`, `L5 B1/B3`); `**` Markdown bold | **AMBER** *(2 RED anchors + 55% `<95w`)* | **$0.00 TTS** immediately; **4–6 block delta TTS** for `Hippocrates`, `Landsteiner`, `Doll & Hill`, `VAD`, `Battle of Arras (1917)` |
| **4** | [`warfare_british_society`](file:///c:/Projects/the-history-revision-hub/data/warfare_british_society.json) (`Opt 12` / `1HI0/12`) | London & WWII, 1939–45 | 22 / 110 / 9,702w | 441.0w / 88.2w | **74**–113w (**`86`**) | 169 clauses • **0 gaps** | 3 / 16 / 78 | **1** | **11** | **4 defects:** `Davis→Davies` (`L19 B2`), `"Tower of London moat"` dup (`L21 B3`), `"West Ham, docks"` (`L17 B2`), *Keep Calm* myth (`L22 B2`) + `179 dead` vs `57,470 casualties` framing (`L16 B4`) | **RED / AMBER** *(1 RED stimulus + thinnest unit: 78% `<95w`)* | **$0.00 TTS** immediately; **6–8 block delta TTS** for `mercenaries`, `concentration camps`, `Crécy`, + factual/copy fixes |

### Key Cross-Unit Takeaways
1. **Spec word-lock passes 100% (4/4), yet 4 real stimulus / core-anchor omissions slip past it:** Automated keyword audits check bold specification phrases only — missing textbook/past-paper stimulus wording such as **`the Reformation`** (`crime_punishment` — **June 2025 Q4** stimulus bullet!), **`mercenaries`** (`warfare_british_society` — real Q4 stimulus bullet!), **`Hippocrates`** (`edexcel_medicine` `L2 B2` — originator of Four Humours!), and **`Karl Landsteiner` (1901 ABO blood groups)** (`edexcel_medicine` `L26 B1` — Western Front early-20th-century blood context!).
2. **Word-density bifurcation across Paper 1:**
   - **High-density tier (newer build standard):** `migrants_britain` (`114.8w/B`, **0** `<95w`) and `crime_punishment` (`107.1w/B`, **15** `<95w`, mostly KT2.3–KT3.4).
   - **Compressed tier (legacy tight word budget):** `edexcel_medicine` (`93.5w/B`, **72/130 [55%] `<95w`**) and `warfare_british_society` (`88.2w/B`, **86/110 [78%] `<95w`**, min `74w`!). Neither unit is unanswerable in general, yet high-tariff 12m/16m answers run noticeably leaner than `migrants_britain`.
3. **2025 Pearson Edexcel Paper 1 Format Alignment (`1HI0` Issue 5 / Issue 6) — ALL 4/4 ALREADY MIGRATED:**
   - From **June 2025**, Edexcel extended Paper 1 timing from `1h 15m` to **`1h 20m` (80 mins, 52 marks)** and split Section A **Question 1** from a single 4-mark *"Describe two features of…"* into two separate 2-mark items: **`Q1(a)` *Describe one feature of [Topic A]* [2 marks]** + **`Q1(b)` *Describe one feature of [Topic B]* [2 marks]**. *(Contrast Paper 2: Booklet P split `Q1(a)/Q1(b)` Consequences [4+4m] and Booklet B split `Q1(a)/Q1(b)` Features [2+2m]. Note also: unlike AQA 8145, Edexcel Paper 1 Historic Environments **do NOT rotate** yearly — all 4 site studies stay permanently fixed.)*
   - **Verified Repo Status:** **0** `"Describe two features"` items remain in any Paper 1 unit (`edexcel_medicine`: 12 split items; `crime_punishment`: 8; `warfare_british_society`: 12; `migrants_britain`: 8; **0** duplicated same-topic pairs across `1(a)` and `1(b)`!). Each HE lesson includes both a paired 4m `1(a)+1(b)` prompt and a standalone 2m `1(a)` prompt.
4. **Markup Convention Note (Non-Bug, Read-Only Observation):** `edexcel_medicine` (`130/130` blocks) and `crime_punishment` (`100/100` blocks) store bold emphasis as Markdown `**...**`, whereas `warfare_british_society` (`83/110` blocks) and `migrants_britain` (`97/100` blocks) store HTML `<strong>...</strong>`. All `**` pairs are balanced (`0` odd-delimiter errors).
5. **Cross-Block Duplicate-Stem & Copy-Paste Glitch Scan:** **0 exact duplicate sentences** across all `440` Paper 1 narrative blocks (vastly cleaner than `american_west` in Paper 2). Only **1 minor duplicated noun** (`"Tower of London moat"` in `warfare_british_society L21 B3`), **1 clunky paren** (`"(Stepney, Poplar, West Ham, docks)"` in `warfare_british_society L17 B2`), **1 misspelled historical surname** (`"Mickey Davis"` vs **Mickey Davies** in `warfare_british_society L19 B2`), and **1 factual nuance slip** (*Keep Calm and Carry On* in `warfare_british_society L22 B2`).

---

## 2. Grading Rubric & Patch Routing Architecture

- **RED (Missing Stimulus / Unanswerable from `narrative_blocks`):** A real Edexcel 2018–2025 past-paper prompt, stimulus bullet, or indispensable named exam anchor is absent from student-facing `lesson.narrative_blocks` (cannot be recalled from the narrative prose or Studio audio alone).
- **AMBER (Thin / Crowded / Minor Nuance):** A standalone 4m, 8m, 12m, or 16m past-paper topic is compressed into `<95w`, split loosely across lessons, omits a secondary named detail/date found in `sources` or mark schemes, or carries a wording/factual hygiene flaw.
- **GREEN (Exam-Ready):** Rich chronological, named-entity, and causal detail inside `narrative_blocks` sufficient for Level 3 / Level 4 marks independently.

### Zero-TTS (`$0.00`) Patch Targets (Verified Repo Paths)
| Unit | Unit JSON (`exam_practice`, `sources`, `key_individuals`, `mock_exams`) | Dedicated Mock Bank File(s) |
|---|---|---|
| `edexcel_medicine` | [`data/edexcel_medicine.json`](file:///c:/Projects/the-history-revision-hub/data/edexcel_medicine.json) | `src/engine/mock_exam_bank_data.js`, `src/engine/mock_exam_bank_p1_p2.js` |
| `crime_punishment` | [`data/crime_punishment.json`](file:///c:/Projects/the-history-revision-hub/data/crime_punishment.json) | `src/engine/mock_exam_bank_crime_punishment.js` |
| `warfare_british_society` | [`data/warfare_british_society.json`](file:///c:/Projects/the-history-revision-hub/data/warfare_british_society.json) | `src/engine/mock_exam_bank_warfare_british_society.js` |
| `migrants_britain` | [`data/migrants_britain.json`](file:///c:/Projects/the-history-revision-hub/data/migrants_britain.json) | `src/engine/mock_exam_bank_migrants_britain.js` |

### Mandatory Remediation Gates (When User Signs Off Any Prose Edits)
Per `exam-specification-word-lock-engine/SKILL.md` Step 7, **do NOT** edit prose or pay for TTS until the user signs off. When approved:
1. Pre-check delta block hashes with `--lessons-only --skip-tts` (confirming `data/r2_audio_sync_manifest.json` preservation).
2. Run **all 5 mandatory pre-TTS gates** in strict order:
   - `node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --strict`
   - `node scripts/audit_exam_question_spec_lock.cjs <unit_id> --strict`
   - `node scripts/audit_model_calibration.cjs <unit_id> --strict` *(zero `(...)` parentheses in `>=8m` essay models)*
   - `node scripts/audit_donow_grounding.cjs`
   - `node scripts/audit_readability.cjs <unit_id> --strict`
3. Close with **6-surface freshness** (`node scripts/verify_unit_freshness.cjs <unit_id>` → `100% FRESH`): (1) Layer 2 `concept_widget` + SHA-1 `prose_hash`, (2) `public/data/stage_answers/<unit_id>.json`, (3) 5-Ring Mind Map (`--include-mindmap`), (4) data mirrors + `build_database.cjs`, (5) detached 28p Master Textbooks, and (6) `sync:audio:r2` / `sync:pdfs:r2` + `verify_sanitization.cjs` + `audit:security` + `npm run build`.

---

## 3. Unit-by-Unit Audit Breakdown

---

### 3.1 `migrants_britain` — Option 13 (`1HI0/13`) — Rank #1 (**GREEN**)
- **Spec file:** [`paper1_13_migrants_britain.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper1_13_migrants_britain.json) (14 topics / 33 points / 166 word-lock clauses, **0 gaps**) — already explicitly documents `Q1(a)/(b) 2+2m`, `52 marks`, `80 mins`.
- **Structure:** 20 lessons, 100 blocks, **11,484w** (avg **574.2w/L**, **114.8w/B**, range `103–133w`, **`0` blocks `<95w`**, `0` blocks `>150w`).
- **Mocks / KIs / EP:** 3 mocks (`mb_mock_1`–`3`), 18 key individuals, 68 `exam_practice` items (`8` split `1(a)/1(b)` Q1 prompts, `0` old `"Describe two features"`).
- **Hygiene & Copy-Paste Scan:** **0 exact duplicate sentences**, **0 glitches**, 4 benign 8-word n-gram spec echoes (`L5 B1`/`L9 B1` *"change and continuity shaped the reasons for migration"*, `L9 B1`/`L13 B4` *"hundreds of thousands of migrants from ireland europe"*).

#### Lesson Word-Count Profile
| L | Title | Words | `B1–B5` | `<95w`? |
|---|---|---:|---|---|
| L1 | KT 1.1: Vikings & Normans, c800–c1100 | 620w | `132, 126, 126, 121, 115` | — |
| L2 | KT 1.1: Royal Finance, Jewish Communities & Wool Traders | 617w | `131, 124, 119, 121, 122` | — |
| L3 | KT 1.2: ‘Alien’ Status, 1290 Expulsion, Black Death & Impact | 623w | `129, 121, 133, 115, 125` | — |
| L4 | KT 1.3: Case Study — York Under the Vikings (Jorvik) | 585w | `121, 113, 122, 117, 112` | — |
| L5 | KT 2.1: Protestant England, Trading Companies & Africa | 582w | `112, 123, 115, 120, 112` | — |
| L6 | KT 2.2: Authorities, Hostility & Migrant Impact, c1500–c1700 | 576w | `120, 110, 122, 111, 113` | — |
| L7 | KT 2.3: Case Study — Flemish & Walloon in Sandwich & Canterbury | 572w | `115, 116, 115, 114, 112` | — |
| L8 | KT 2.3: Case Study — Huguenots in 17th-C England | 574w | `117, 113, 116, 113, 115` | — |
| L9 | KT 3.1: Industrialisation, Empire & Transatlantic Slavery | 581w | `112, 122, 118, 113, 116` | — |
| L10 | KT 3.2: Experience & Impact — Hostility, Orientalism & Politics | 560w | `116, 113, 111, 112, 108` | — |
| L11 | KT 3.3: Case Study — Liverpool in the 19th Century | 562w | `115, 111, 119, 113, 104` | — |
| L12 | KT 3.3: Case Study — Jewish Migrants in the East End | 544w | `114, 106, 108, 108, 108` | — |
| L13 | KT 4.1: World Wars, Decolonisation, EU & Immigration Laws | 569w | `112, 111, 111, 117, 118` | — |
| L14 | KT 4.2: Public Services, Anti-Racism & Race Relations Acts | 557w | `112, 115, 114, 113, 103` | — |
| L15 | KT 4.3: Case Study — Bristol & 1963 Bus Boycott | 560w | `109, 109, 116, 114, 112` | — |
| L16 | KT 4.3: Case Study — Asian Migrants in Leicester from 1945 | 557w | `109, 112, 117, 109, 110` | — |
| L17 | KT 5.1: Notting Hill — HMOs, Rachman, Kenrick & Portobello | 564w | `116, 116, 112, 111, 109` | — |
| L18 | KT 5.1: Caribbean Culture — All Saints Rd, Shebeens & ‘Pardner’ | 554w | `113, 112, 111, 108, 110` | — |
| L19 | KT 5.1: Racism, 1958 Riots, Kelso Cochrane & Mosley 1959 | 566w | `108, 111, 116, 116, 115` | — |
| L20 | KT 5.1–5.2: Black Activism — Claudia Jones, Mangrove Nine & Sources | 561w | `106, 113, 111, 112, 119` | — |

#### Past-Paper Stress Test Matrix (`1HI0/13`, 2022–2025 — First Assessed June 2022)
| Year / Q | Edexcel Prompt / Focus & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2022 Q1 | Describe two features of Notting Hill that encouraged Caribbean migrants to settle | `L17 B1` (116w), `L17 B5` (109w), `L18 B1` (113w) | **GREEN** | — |
| 2022 Q2(a) | How useful are Sources A & B for an enquiry into Caribbean cultures & entertainment (shebeens, food, music) | `L18 B1–B4` (444w) | **GREEN** | — |
| 2022 Q3 | Explain one way attitudes towards migrants (19th c) were similar to c1900–present | `L10 B1`, `L11 B3`, `L12 B5`, `L14 B2` | **GREEN** | — |
| 2022 Q4 | Explain why Viking migration brought change to England | `L1 B1–B2` (258w), `L3 B5` (125w), `L4 B1–B5` (585w) | **GREEN** | — |
| 2022 Q5 | Positive experiences of migrants, c1500–c1700 | `L5 B2`, `L6 B2–B5`, `L7 B1–B5`, `L8 B2–B4` | **GREEN** | — |
| 2022 Q6 | *"The British Empire was the main reason for migration, c1700–c1900."* How far do you agree? | `L9 B1–B4` (465w) | **GREEN** | — |
| 2023 Q1 | Describe two features of the British Black Panther movement in Notting Hill | `L20 B3` (111w: Altheia Jones-LeCointe, Darcus Howe, Barbara Beese, youth schools, bookshops, patrols) | **GREEN** | — |
| 2023 Q2(a) | How useful are Sources A & B for an enquiry into housing problems & Rachman | `L17 B2–B3` (228w: HMOs, Pearl Jephcott, 1957 Rent Act, ‘winkling’) | **GREEN** | — |
| 2023 Q3 | Explain one way patterns of migration c1500–c1700 were different from c1700–c1900 | `L5 B5` (112w) vs `L9 B5` (116w) | **GREEN** | — |
| 2023 Q4 | Explain why there were changes in the legal status / rights of migrants | `L3 B3`, `L6 B2`, `L13 B1–B3`, `L14 B3` | **GREEN** | — |
| 2023 Q5 | *"Changes in British society was the main reason why migration increased, c1500–c1900."* (Huguenots) | `L5 B1–B3`, `L8 B1–B2`, `L9 B1–B4` | **GREEN** | — |
| 2024 Q1 | Describe two features of the Notting Hill Housing Trust (Bruce Kenrick, 1963) | `L17 B4` (111w) | **GREEN** | — |
| 2024 Q2(a) | How useful are Sources A & B for an enquiry into Black activism in Notting Hill | `L20 B1–B4` (442w) | **GREEN** | — |
| 2024 Q3 | Explain one way opportunities for Jewish migrants in the medieval period were similar to c1700–c1900 | `L2 B1` (131w) vs `L12 B2–B4` (322w) | **GREEN** | — |
| 2024 Q6 | *"Safety from religious persecution was the main reason migrants came to England, c1500–c1700."* (Huguenots) | `L5 B1`, `L7 B1`, `L8 B1` | **GREEN** | — |
| 2025 Q1(a)/(b) & Q2(a)/(b) | Notting Hill racial tensions, policing & reaction to the murder of Kelso Cochrane (1959) | `L19 B1–B5` (566w; `B4` 116w covers Cochrane, Interracial Committee, 6 June 1959 march) | **GREEN** | — |
| 2025 Q3 | Explain one way the impact of migrants c800–c1500 was similar to c1500–c1700 | `L3 B5` (125w) vs `L6 B3–B5` (346w) | **GREEN** | — |
| General | **`CUKC` acronym** (1948 British Nationality Act) | `L13 B3` spells out *Citizen of the United Kingdom and Colonies*; acronym `CUKC` sits in other fields only | **AMBER (M1)** | **$0.00 TTS** (keep alias paired in `exam_practice` / `mock_exam_bank_migrants_britain.js`) |
| General | **`Justice Salmon`** shorthand | `L19 B3` writes *"Mr Justice Cyril Salmon"* (accurate, just middle-name difference) | **AMBER (M2)** | **$0.00 TTS** (no prose edit needed) |

**Unit Verdict:** HistoryStep's benchmark GCSE Paper 1 unit. Zero prose rewrites recommended.

---

### 3.2 `crime_punishment` — Option 10 (`1HI0/10`) — Rank #2 (**AMBER — 1 RED Stimulus Word**)
- **Spec file:** [`paper1_10_crime_punishment.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper1_10_crime_punishment.json) (14 topics / 33 points / 183 word-lock clauses, **0 gaps**).
- **Structure:** 20 lessons, 100 blocks, **10,711w** (avg **535.5w/L**, **107.1w/B**, range `84–129w`, **`15` blocks `<95w`**, `0` blocks `>150w`).
- **Mocks / KIs / EP:** 4 mocks (`mock_a`, `mock_b`, `mock_c`, `mock_radar`), 22 key individuals, 52 `exam_practice` items (`8` split `1(a)/1(b)` Q1 prompts, `0` old `"Describe two features"`).
- **Hygiene & Copy-Paste Scan:** **0 exact duplicate sentences**, **0 syntax glitches**, 2 benign spec-phrase echoes (`L17 B1`/`L17 B4` *"an inner city area of poverty and discontent"*, `L17 B1`/`L18 B2` *"around flower and dean street and dorset street"*). Bold markup uses `**...**` (`100/100` blocks, all paired).

#### Lesson Word-Count Profile (`<95w` blocks bolded)
| L | Title | Words | `B1–B5` | `<95w` |
|---|---|---:|---|---:|
| L1 | KT 1.1: Anglo-Saxon Crime, Tithings & Wergild | 525w | `109, 109, 106, 103, 98` | 0 |
| L2 | KT 1.2: Norman Conquest — Forest Laws & Murdrum | 536w | `112, 112, 106, 108, 98` | 0 |
| L3 | KT 1.3: Later Medieval Justice — Henry II, Constables & JPs | 521w | `103, 101, 105, 111, 101` | 0 |
| L4 | KT 1.4: Church — Sanctuary, Benefit of Clergy & Ordeal | 517w | `104, 102, 103, 107, 101` | 0 |
| L5 | KT 2.1: Heresy, Treason & Tudor Religious Rollercoaster | 496w | `97, 104, 100, 96, 99` | 0 |
| L6 | KT 2.2: Vagabondage, Poor Laws, Watchmen & Bridewells | 510w | `100, 105, 101, 100, 104` | 0 |
| L7 | KT 2.3: Gunpowder Plotters, Transportation & Bloody Code | 484w | `102, 103, 101, **`87`**, **`91`**` | **2** |
| L8 | KT 2.4: Matthew Hopkins & East Anglian Witch-Hunts | 471w | `101, 99, **`84`**, 96, **`91`**` | **2** |
| L9 | KT 3.1: Highway Robbery, Poaching & Smuggling | **446w** | `**`94`**, **`84`**, **`92`**, **`89`**, **`87`**` | **5** |
| L10 | KT 3.2: Ending Witchcraft (1736) & Tolpuddle Martyrs | 488w | `100, **`94`**, 108, 97, **`89`**` | **2** |
| L11 | KT 3.3: Fielding, Peel’s Met (1829) & Rise of CID | 466w | `96, **`87`**, 99, **`94`**, **`90`**` | **3** |
| L12 | KT 3.4: Bloody Code, Transportation, Howard, Fry & Pentonville | 485w | `97, 96, 101, 100, **`91`**` | **1** |
| L13 | KT 4.1: Modern Theft, Smuggling, Terrorism & Definitions | 616w | `126, 129, 117, 117, 127` | 0 |
| L14 | KT 4.2: Modern Policing — Neighbourhood Watch, Tech & DNA | 582w | `117, 117, 115, 116, 117` | 0 |
| L15 | KT 4.3: COs, Open Prisons, Young Offenders & Non-Custodial | 611w | `129, 122, 119, 120, 121` | 0 |
| L16 | KT 4.4: Derek Bentley & Abolition of Death Penalty | 592w | `115, 119, 119, 115, 124` | 0 |
| L17 | KT 5.1: Whitechapel — Rookeries, Peabody & Workhouses | 603w | `124, 122, 120, 118, 119` | 0 |
| L18 | KT 5.2: Whitechapel — Lodging Houses, Irish & Jewish Migration | 584w | `117, 121, 114, 114, 118` | 0 |
| L19 | KT 5.3: Policing Whitechapel — Warren, H Division & Beats | 598w | `125, 118, 118, 117, 120` | 0 |
| L20 | KT 5.4: 1888 Investigation, Rivalry, Media & Sources | 580w | `117, 116, 116, 115, 116` | 0 |

#### Past-Paper Stress Test Matrix (`1HI0/10`, 2018–2025)
| Year / Q | Edexcel Prompt / Focus & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1 | Describe two features of life in Whitechapel workhouses | `L17 B3` (120w: South Grove, Baker’s Row, oakum, stone-breaking) | **GREEN** | — |
| 2019 Q1 | Describe two features of the Whitechapel Vigilance Committee | `L20 B3` (116w: George Lusk, 10 Sept 1888, night patrols, reward, *From Hell*) | **GREEN** | — |
| 2020 Q1 | Describe two features of the Peabody Estate & housing | `L17 B2` (122w: 1875 Act, 1881, 286 flats, 3–6s rent barrier) | **GREEN** | — |
| 2021 Q1 | Describe two features of lodging houses in Whitechapel | `L18 B2` (121w: 200+ houses, 8,500 beds, 4d/2d hangover, false names) | **GREEN** | — |
| 2022 Q1 | Describe two features of H Division policing in Whitechapel | `L19 B3–B4` (235w: Leman St, Arnold, 575 officers, beat routine, dark courts) | **GREEN** | — |
| **2023 Q1** | **Describe two features of the growth of socialism in Whitechapel** | **2 sentences (~35w) in `L18 B5`** (*socialism and anarchism, Arbeter Fraint, Berner Street club*); **no `Social Democratic Federation (SDF)` / 1886–88 protest detail** | **AMBER (C1)** | **$0.00 TTS** (`L18` `exam_practice` / `sources`); **optional 1-block delta TTS** (`L18 B5`) adding SDF & Matchgirls’/East End radical context |
| 2024 Q1 | Describe two features of types of crime committed in Whitechapel | `L17 B5` + `L19 B5` (239w: theft, prostitution, alcohol, gangs, Bessarabian Tigers) | **GREEN** | — |
| 2025 Q1(a) | Describe one feature of accommodation for the poor in Whitechapel | `L17 B1–B2` + `L18 B2` (367w) | **GREEN** | — |
| 2018–2025 Q2(a)/(b) | Enquiries into poverty & crime, immigrants, policing difficulties, Ripper investigation | `L17–L20` (2,365w across all 4 lessons, Booth 35.7%, MEPO 3, HO 144, Old Bailey, Wynne Baxter, Goulston St) | **GREEN** | — |
| 2021 (Nov) Q4 | Explain why there have been changes in the crime of theft, c1900–present (`credit cards`; `shoplifting`) | `L13 B1` (126w: car crime, shoplifting, credit card fraud, cybercrime) | **GREEN** | — |
| 2023 Q4 | Explain why the role of local communities in law enforcement changed, c1000–c1700 (`trial by ordeal`; `watchmen`) | `L1 B2–B3`, `L3 B2`, `L4 B4`, `L6 B4–B5` | **GREEN** | — |
| **2024 Q4** | **Explain why there were changes in transportation as a punishment, c1610–c1868 (`colonies in North America`; `discovery of gold in Australia`)** | `L7 B4` (**87w**, North America — omits exact phrase `"colonies in North America"`) + `L12 B2` (96w, Australia + 1851 gold rushes) | **AMBER (C2)** | **$0.00 TTS** (`mock_exam_bank_crime_punishment.js` WAGOLL tying exact stimulus `"colonies in North America"` + `"gold rush"` mechanics); optional expand `L7 B4` on refresh |
| **2025 Q4** | **Explain why there were more prosecutions for heresy and treason, c1500–c1700 (`the Reformation`; `the Gunpowder Plot (1605)`)** | `L5 B1–B3` (301w) + `L7 B1–B3` (306w) — **the word `"Reformation"` is ABSENT from ALL `narrative_blocks`!** (Appears only in other fields of `L3,L4,L5,L6,L8,L10`!) | **RED (C-R1)** | **$0.00 TTS:** Bridge in `L5` `exam_practice` & `mock_exam_bank_crime_punishment.js`. **Delta TTS (1 block):** add *"English Reformation"* / *"European Reformation"* into `L5 B1` |
| Q5/Q6 (Peel / Met) | *"Robert Peel's work was the most significant change in law enforcement, c1700–c1900."* | `L11 B1–B5` (466w; **`B2` 87w, `B4` 94w, `B5` 90w**) | **AMBER (C3)** | **$0.00 TTS** first; consider thickening `L11 B2` (Peel's penal reform) on a refresh |
| Q5/Q6 (Bloody Code / Transp.) | *"Transportation had a greater impact on crime than the Bloody Code, c1600–c1900."* | `L7 B4–B5` (`87w, 91w`), `L9 B5` (**87w**), `L12 B1–B2` (`97w, 96w`) | **AMBER (C4)** | Same KT2.3/KT3.1 thinness cluster — bridge with `$0.00 TTS` models now |
| Q5/Q6 (Pentonville / Prisons) | *"Establishment of Pentonville prison was a turning point, c1500–present."* | `L12 B3–B5` (`101w, 100w, **`91w`**`), `L15 B3–B5` (360w) | **GREEN** | — |
| **KT 3.1 Density** | Highway robbery, smuggling & poaching (all 5 blocks `<95w`!) | `L9` totals **446w** (`94, 84, 92, 89, 87w`) — thinnest lesson in unit | **AMBER (C5)** | Optional delta refresh bringing `L9` closer to KT4/KT5's ~580w standard |
| **KT 2.4 Density** | Matthew Hopkins's methods (`L8 B3` = **84w**, omits noun `"pricking"` — uses `"pricked"`) | `L8 B3` (84w), `L8 B5` (91w) | **AMBER (C6)** | `$0.00 TTS` fine; tiny polish if refreshing KT2 |

**Summary of Delta TTS Scope (Optional Future Wave):** Only **2–4 blocks** strictly needed (`L5 B1` *Reformation*, `L18 B5` *SDF/socialism*, optionally `L7 B4` *colonies in North America* and `L9` if desired).

---

### 3.3 `edexcel_medicine` — Option 11 (`1HI0/11`) — Rank #3 (**AMBER — 2 RED Anchors + 55% `<95w`**)
- **Spec file:** [`paper1_11_medicine_britain.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper1_11_medicine_britain.json) (28 topics / 63 points / 147 word-lock clauses, **0 gaps**; Issue 6 Summer 2026+, 52 marks, 80 mins).
- **Structure:** 26 lessons, 130 blocks, **12,156w** (avg **467.5w/L**, **93.5w/B**, range `80–107w`, **`72` blocks `<95w` [55.4%!]**, `0` blocks `>150w`).
- **Mocks / KIs / EP:** 3 mocks (`mock_a_2026_predict`, `mock_b_2026_predict`, `mock_c_2026_predict`), 36 key individuals, 70 `exam_practice` items (`12` split `1(a)/1(b)` Q1 prompts, `0` old `"Describe two features"`).
- **Hygiene & Copy-Paste Scan:** **0 exact duplicate sentences**, **0 8-word n-gram dups**, **0 syntax glitches**. Bold uses `**...**` (`130/130` blocks, all balanced). **1 `AGENTS.md` §4.3 violation:** off-spec Latin binomial **`*Yersinia pestis*`** appears inside `L5 B1` & `L5 B3` (and `L10 B2`!).

#### Lesson Word-Count Profile (`<95w` blocks flagged)
| L | Title | Words | `<95w` Blocks | L | Title | Words | `<95w` Blocks |
|---|---|---:|---:|---|---|---:|---:|
| L1 | KT1.1: Supernatural & Religious | 467w | **3** (`93,86,91`) | L14 | KT3.4: Ether, Chloroform & Antisepsis | 459w | **3** (`90,88,90`) |
| L2 | KT1.2: Galen, Four Humours & Miasma | 476w | **2** (`93,93`) | L15 | KT3.5: John Snow, Cholera & 1875 Act | 480w | **2** (`91,93`) |
| L3 | KT1.3: Rituals, Bleeding & Purging | 484w | **1** (`94`) | L16 | KT4.1: Genetics, DNA & Human Genome | **443w** | **5** (`91,88,93,90,81`) |
| L4 | KT1.4: Care Providers & Hospitals | 493w | 0 | L17 | KT4.2: Lifestyle & Diagnostic Tech | 457w | **3** (`92,87,88`) |
| L5 | KT1.5: Black Death (1348–49) | 499w | 0 | L18 | KT4.3: Magic Bullets & NHS (1948) | 467w | **4** (`94,94,92,91`) |
| L6 | KT2.1: Printing Press & Royal Society | 458w | **4** (`91,88,92,90`) | L19 | KT4.4: Penicillin (Fleming/Florey/Chain) | 470w | **2** (`93,87`) |
| L7 | KT2.2: Thomas Sydenham (1676) | 451w | **5** (`94,89,94,89,85`) | L20 | KT4.5: Fight Against Lung Cancer | 456w | **5** (`93,94,91,88,90`) |
| L8 | KT2.3: Andreas Vesalius (1543) | 468w | **2** (`91,91`) | L21 | KT5.1: WF Sector, Trenches & Battles | 463w | **3** (`90,91,89`) |
| L9 | KT2.4: William Harvey (1628) | 481w | **1** (`89`) | L22 | KT5.2: Mud, Vermin & Trench Illnesses | 479w | **1** (`94`) |
| L10 | KT2.5: Great Plague (1665) | 472w | **3** (`90,93,92`) | L23 | KT5.3: Shrapnel, Gas & Infection | 483w | **2** (`94,94`) |
| L11 | KT3.1: Pasteur & Koch | 458w | **4** (`90,94,85,92`) | L24 | KT5.4: Chain of Evacuation | 469w | **3** (`94,92,89`) |
| L12 | KT3.2: Jenner & Smallpox Vaccine | **449w** | **4** (`92,92,90,80`) | L25 | KT5.5: Thomas Splint, Debridement & X-Rays | 476w | **1** (`88`) |
| L13 | KT3.3: Nightingale & Nursing Reform | **434w** | **5** (`87,87,88,86,86`) | L26 | KT5.6: Blood Storage, Cushing & Gillies | 464w | **4** (`91,91,94,91`) |

#### Past-Paper Stress Test Matrix (`1HI0/11`, 2018–2025)
| Year / Q | Edexcel Prompt / Focus & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1 | Describe two features of blood transfusions on the Western Front | `L26 B1–B3` (279w: Lewisohn, Weil, Rous-Turner, Robertson, Cambrai) — **BUT `Karl Landsteiner` (1901 blood groups) is ABSENT from prose!** (Present only in other fields of `L9, L14, L26`!) | **RED (M-R2)** | **$0.00 TTS** (ensure `exam_practice` & mock bank foreground Landsteiner 1901); **Delta TTS (1 block):** add Landsteiner (1901) + indirect/direct terms to `L26 B1` |
| 2019 Q1 | Describe two features of ill health arising from the trench environment | `L22 B1–B5` (479w: trench foot, trench fever, dysentery, shell shock) | **GREEN** | — |
| 2020/Nov Q1 | Describe two features of the use of the Thomas splint | `L25 B3` (99w: 80% → 18% mortality, Robert Jones, Dec 1915, Hugh Owen Thomas) | **GREEN** | — |
| 2021 Q1 | Describe two features of dressing stations | `L24 B3` (**94w**: half mile back, Field Ambulances, anti-tetanus serum, horse/motor) | **GREEN** | *(borderline `<95w`)* |
| 2022 Q1 | Describe two features of the underground hospital at Arras | `L21 B4` (**91w**: Thompson’s Cave, 800 yds, 700 beds, electric light, running water) — omits date/name **`Battle of Arras (April 1917)`** | **AMBER (M1)** | **$0.00 TTS** note; optional add *Battle of Arras (April 1917)* on `L21` refresh |
| 2023 Q1 | Describe two features of problems transporting wounded soldiers | `L21 B1–B3` (283w), `L24 B1, B3, B5` (281w) | **GREEN** | — |
| 2024 Q1 | Describe two features of new techniques in wound treatment | `L25 B1–B3` (291w: debridement, Carrel-Dakin, Thomas splint) | **GREEN** | — |
| 2025 Q1(a) | Describe one feature of the terrain around Ypres | `L21 B1` (97w: Ypres salient, Passchendaele Ridge, liquid mud, smashed drains) — omits named flashpoints **`Hill 60` / `Hooge` / `Third Ypres`** from prose (sit in other fields) | **AMBER (M2)** | **$0.00 TTS** (`L21` sources/exam tips) |
| 2025 Q1(b) | Describe one feature of the Thomas splint (or blood transfusions) | `L25 B3` (99w) / `L26 B1–B3` (`Landsteiner` gap noted above!) | **GREEN / RED (M-R2)** | See `M-R2` above |
| 2018–2025 Q2(a)/(b) | Enquiries into stretcher bearers (2018/19), trench foot (2022), battle injuries (2023), difficulties caring for wounded (2024/25) | `L21–L26` strong on RAMC, QAIMNS, FANY, stretcher bearers — **BUT `VAD` (Voluntary Aid Detachment)** is **ABSENT from `L24` prose** (only in `Source E`!) | **AMBER (M3)** | **$0.00 TTS**; fold **VAD** into `L24 B4` on refresh |
| 2018 Q3 | Prevention of infectious diseases: Renaissance vs c1700–c1900 | `L10 B2–B4` vs `L12`, `L15` | **GREEN** | — |
| 2019 Q3 | Ideas about cause of illness: c1700–c1850 vs c1900–present | `L11 B1` (90w), `L15 B1` (91w) vs `L16`, `L17` | **GREEN** | — |
| 2021 (Nov) Q3 | Surgery: c1700–c1800 vs c1900–present | `L14 B1` (90w) vs `L18 B5` (91w), `L20 B3` (91w) | **GREEN** | — |
| 2024 Q3 | Treatment of infectious diseases: medieval vs modern | `L3`, `L5 B3` vs `L18 B1–B2`, `L19` | **GREEN** | — |
| 2025 Q3 | Great Plague (1665) similar to Cholera epidemic (1854) | `L10 B1–B5` (472w) vs `L15 B1–B3` (287w) | **GREEN** | — |
| 2018 / 2022 Q4 | Explain why hospital care and treatment improved, c1700–c1900 (`Nightingale School for Nurses`; `antiseptics`) | `L13 B1–B5` (**434w — thinnest lesson in unit, ALL 5 blocks 86–88w!**) + `L14 B4–B5` (186w) | **AMBER (M4)** | **$0.00 TTS** WAGOLL ok, but **L13** is the prime candidate for +20w/block thickening if refreshed |
| 2025 Q4 | Explain why Pasteur's Germ Theory (1861) led to changes in medicine | `L11 B2–B5` (`94, 85, 97, 92w`) + `L14 B4` (Lister) + `L15 B5` (1875 Act) — **note: omits Pasteur's 1879–85 vaccines (chicken cholera, anthrax, rabies)** | **AMBER (M5)** | **$0.00 TTS** (`L11` WAGOLL); optional 1-sentence mention on `L11` refresh |
| Core Classical Anchor | **`Hippocrates`** (Theory of the Four Humours & clinical observation — paired with Galen in every Edexcel medieval textbook & Q4/Q5/Q6 mark scheme!) | `L2 B2` (96w) says only *"started in ancient Greece and built up by Galen"* — **`Hippocrates` is ABSENT from ALL 130 `narrative_blocks`!** (Appears in other fields of `L2,L3,L4,L6,L7`!) | **RED (M-R1)** | **$0.00 TTS:** verify `exam_practice`/mocks explicitly prompt Hippocrates; **Delta TTS (1 block):** add `Hippocrates` to `L2 B2` |
| Modern Case Study 2 | **Fight against lung cancer — `Richard Doll` & `Bradford Hill` (1950 study)** | `L20 B1` (93w) skips straight to *"Driven by mass cigarette smoking..."* — **Doll & Hill ABSENT from prose** (sit in `Source A`!) | **AMBER (M6)** | **$0.00 TTS** now; add Doll & Hill (1950) to `L20 B1` on refresh |
| Modern Prevention | **Mass vaccinations & lifestyle (`MMR`, `HPV`, `BCG`, `2002` tobacco ad ban)** | `L18 B4` mentions polio & diphtheria only; `L17 B5`/`L20 B5` cover 2007 ban, 2015 cars, 2016 plain packs (`HPV`/`MMR`/`BCG` absent from prose) | **AMBER (M7)** | **$0.00 TTS** models; add 1 clause in `L18 B4` if refreshed |
| WF Early-20th-C Context | **Geoffrey Keynes** (portable transfusion kit, 1917–18) | Absent from `L26` prose (in other fields of `L26`) | **AMBER (M8)** | `$0.00 TTS` sufficient |
| **Hygiene (`AGENTS.md` §4.3)** | Latin binomial ban (`*Yersinia pestis*`) | Appears verbatim in **`L5 B1`**, **`L5 B3`**, **`L10 B2`** | **AMBER (M9)** | Replace with *"plague bacteria"* during next delta TTS pass |

**Summary of Delta TTS Scope (High-Value Surgical Pass):** 4–6 blocks (`L2 B2` *Hippocrates*, `L26 B1` *Landsteiner*, `L20 B1` *Doll & Hill*, `L24 B4` *VAD*, `L21 B4` *Battle of Arras April 1917*, `L5 B1/B3` & `L10 B2` remove *Yersinia pestis*), optionally expanding `L13` (*Nightingale*, currently 434w total).

---

### 3.4 `warfare_british_society` — Option 12 (`1HI0/12`) — Rank #4 (**RED / AMBER — 1 RED Stimulus + 78% `<95w` + 4 Defects**)
- **Spec file:** [`paper1_12_warfare_british_society.json`](file:///c:/Projects/the-history-revision-hub/public/data/specifications/paper1_12_warfare_british_society.json) (14 topics / 33 points / 169 word-lock clauses, **0 gaps**).
- **Structure:** 22 lessons, 110 blocks, **9,702w** (avg **441.0w/L**, **88.2w/B**, range **`74–113w`**, **`86` blocks `<95w` [78.2%!!]**, `0` blocks `>150w`) — **thinnest Paper 1 unit by far** (`2,454w` shorter than `edexcel_medicine` and `1,782w` shorter than `migrants_britain`!).
- **Mocks / KIs / EP:** 3 mocks (`wb_mock_1`–`3`), 16 key individuals, 78 `exam_practice` items (`12` split `1(a)/1(b)` Q1 prompts, `0` old `"Describe two features"`).
- **Hygiene & Copy-Paste Scan:** **0 exact duplicate sentences**, **0 8-word n-gram dups**. Bold uses `<strong>...</strong>` (`83/110` blocks). **4 live prose / factual defects spotted via full-text read:**
  1. **`L19 B2` (Factual spelling):** Writes *"Mickey and Doris **Davis**"* — verified real surname is **Mickey Davies** (*London Fruit & Wool Exchange, Spitalfields*).
  2. **`L21 B3` (Copy/wording dup):** *"the medieval dry moat of the **Tower of London moat** grew potatoes and carrots."* (double `"moat"`).
  3. **`L17 B2` (Copy/wording dup):** *"East End docks **(Stepney, Poplar, West Ham, docks)**"* (stray `"docks"` inside parens).
  4. **`L22 B2` (Historical inaccuracy):** Frames **`"Keep Calm and Carry On"`** as an active Blitz uplift slogan — Imperial War Museum / National Archives records confirm it was held in **emergency reserve**, **never widely displayed** in 1939–40, and ~2.45 million copies were pulped in 1940! *(Also note `L16 B4`: compares **`179` British dead** directly against **`57,470` Somme *casualties*** instead of `19,240` killed — apples-to-oranges framing!)*

#### Lesson Word-Count Profile (`<95w` blocks flagged)
| L | Title | Words | `<95w` Blocks | L | Title | Words | `<95w` Blocks |
|---|---|---:|---:|---|---|---:|---:|
| L1 | KT1.1: Medieval Army, Weapons & Knight | **420w** | **5** (`87,91,83,78,81`) | L12 | KT3.4: Battle of Balaclava (1854) | **423w** | **5** (`91,86,89,76,81`) |
| L2 | KT1.2: Feudal Recruitment & Civilians | 449w | **4** (`86,76,86,88`) | L13 | KT4.1: Modern Weapons, Corps & Guerrilla | **413w** | **5** (`83,81,77,83,89`) |
| L3 | KT1.3: Battle of Falkirk (1298) | 477w | **3** (`94,86,89`) | L14 | KT4.2: Conscription, Women, COs & Home Front | 464w | **3** (`89,83,89`) |
| L4 | KT1.4: Battle of Agincourt (1415) | 448w | **4** (`90,80,91,92`) | L15 | KT4.3: Western Front & Somme (1916) | **437w** | **5** (`88,90,87,91,81`) |
| L5 | KT2.1: Pike-and-Shot & Standing Army | 471w | **2** (`88,86`) | L16 | KT4.4: The Iraq War (2003) | **430w** | **4** (`93,82,79,77`) |
| L6 | KT2.2: New Model Army | **417w** | **4** (`81,78,76,86`) | L17 | KT5.1: Target London & 1939 Preparations | **422w** | **4** (`74,79,86,82`) |
| L7 | KT2.3: Civil War Impact on Civilians | 469w | **3** (`84,93,90`) | L18 | KT5.2: Black Saturday, Incendiaries & V2 | **426w** | **5** (`80,89,82,82,93`) |
| L8 | KT2.4: Battle of Naseby (1645) | **426w** | **4** (`86,76,84,85`) | L19 | KT5.3a: Shelters, Mickey’s & Disasters | **427w** | **5** (`88,78,84,92,85`) |
| L9 | KT3.1: Industrialisation & Rifles | 461w | **2** (`91,82`) | L20 | KT5.3b: Everyday Survival & Morale | 462w | **3** (`93,81,94`) |
| L10 | KT3.2: Cardwell, Civilians & Reporting | **435w** | **5** (`79,90,90,90,86`) | L21 | KT5.4: Royal Family, CWR & Dig for Victory | 448w | **4** (`93,86,84,89`) |
| L11 | KT3.3: Battle of Waterloo (1815) | 443w | **3** (`76,89,83`) | L22 | KT5.5: Blitz Purpose, Propaganda & Sources | **434w** | **4** (`94,78,74,91`) |

#### Past-Paper Stress Test Matrix (`1HI0/12`, 2018–2025)
| Year / Q | Edexcel Prompt / Focus & Stimulus Bullets | Evidence in `narrative_blocks` | Rating | Patch Route |
|---|---|---|---|---|
| 2018 Q1 | Describe two features of evacuation from London | `L17 B3` (**86w**: Operation Pied Piper, 600k Londoners, poverty shock, Phoney War return) | **AMBER (W1)** | OK for 4m, `<95w` |
| 2023 Q1 | Describe two features of Anderson shelters | `L17 B4` (**82w**: corrugated steel, sunken garden trench, damp/no-garden limits) | **AMBER (W2)** | OK for 4m, `<95w` |
| 2024 Q1 | Describe two features of significance of London as a target | `L17 B1–B2` (**74w, 79w**: Westminster, 8.6m, 40%+ ports, 30-min flight, Thames loops) | **AMBER (W3)** | OK for 4m, shortest blocks in Paper 1 |
| 2025 Q1(a)/(b) | Cabinet War Rooms (plus 2nd WWII London feature) | `L21 B2` (**86w**: Treasury bunker, 5ft concrete slab, 24h Map Room, Transatlantic phone) | **AMBER (W4)** | OK for 2m |
| 2018–2025 Q2(a)/(b) | Impact of bombing on daily life; protection of civilians; docks attacks | `L18–L22` covers all prescribed sites (`Black Saturday`, `Deptford V2`, `Aldwych`, `Mickey’s`, `South Hallsville`, `Bethnal Green`, `MOI`, `LCC maps`) | **AMBER (W5)** | **Fix factual defects** (`Davies`, `Keep Calm`, `"Tower of London moat"`, `"West Ham, docks"`) |
| 2018 Q3 | Mounted knight vs tanks (similarity/difference) | `L1 B1, B4` (`87, 78w`) vs `L13 B1` (**83w**), `L15 B3` (**87w**) | **GREEN** | — |
| 2019 / 2023 Q3 | Impact of warfare on civilians across eras (c1500–c1700 vs c1900–present) | `L7 B1–B4` vs `L14 B4` (102w) | **GREEN** | — |
| 2020 Q3 | Role of military commanders (Henry V vs Haig) | `L4 B2, B4` vs `L15 B4` (**91w**) | **GREEN** | — |
| 2022 Q3 | Heavy artillery vs computerised high-tech warfare | `L9 B3` (**82w**) vs `L13 B4` (**83w**), `L16 B2` (**82w**) | **GREEN** | — |
| 2024 Q3 | Fighting methods: Waterloo vs Iraq War (2003) | `L11 B2–B4` vs `L16 B2–B4` (`82, 79, 77w`) | **GREEN** | — |
| **Q4 (Real past paper)** | **Explain why the feudal army declined, c1250–c1500 (`mercenaries`; `gunpowder`)** | `L2 B1–B2` (`86, 76w`) + `L1 B3` (`83w`) — **the exact stimulus word `"mercenaries"` is ABSENT from ALL `narrative_blocks`!** (Uses *"paid contract armies"* / *"indentures"*; `mercenar*` sits only in other fields of `L1,L3,L6,L10`!) | **RED (W-R1)** | **$0.00 TTS:** align `L2` `exam_practice` & `mock_exam_bank_warfare_british_society.js`; **Delta TTS (1 block):** add *"paid mercenaries"* to `L2 B2` |
| 2018 Q4 | Explain why impact of war on civilians changed, c1900–present (`conscription`; `evacuation`) | `L14 B1` (`89w`), `L14 B4` (`102w`), `L17 B3` (`86w`) | **GREEN** | — |
| 2019 Q4 | Explain why nature of army recruitment changed, c1700–c1900 (`William Russell`; Cardwell) | `L10 B1–B2, B4` (`79, 90, 90w`) — note uses *William **Howard** Russell* | **AMBER (W6)** | Fine, just `<95w` |
| 2022 Q4 | Explain why role of government changed, c1900–present (`DORA`; propaganda) | `L14 B4–B5` (`102, 101w`) | **GREEN** | — |
| 2023 Q4 | Explain why weapons changed, c1700–present (`Enfield rifle`; `nuclear science`) | `L9 B2` (`98w`), `L13 B3` (**77w** — nuclear weapons condensed to 2 sentences!) | **AMBER (W7)** | Expand nuclear/Cold War impact slightly on refresh |
| 2024 Q4 | Explain why methods to raise/organise armies changed, c1250–c1500 (`cannon`; `professionalisation`) | `L1 B3` (`83w`), `L2 B2` (`76w`) | **AMBER (W8)** | Same KT1.1–1.2 thinness cluster (`420w`/`449w`) |
| 2025 Q4 | Explain why the role of cavalry changed, c1250–c1700 (`mounted knight`; `Oliver Cromwell`) | `L1 B4` (**78w**), `L5 B3` (`102w`), `L6 B2` (**78w**), `L8 B4` (**84w**) | **AMBER (W9)** | All 3 core cavalry blocks `<85w`; bridge with WAGOLL now (`$0.00 TTS`) |
| **Boer War Stimulus** | **`concentration camps`** (Emily Hobhouse, 1901) | `L10 B5` (86w) writes *"cramped **camps**"* — omits exact term **`"concentration camps"`** (present in other fields only!) | **AMBER (W10)** | **$0.00 TTS** now; add exact term `"concentration camps"` to `L10 B5` on refresh |
| **Medieval Longbow Case** | **`Crécy` (1346) / `Poitiers` (1356)** (classic Q5/Q6 knight-decline examples; Froissart *Crécy* is literally `L1 Source D`!) | Both **ABSENT from ALL `narrative_blocks`!** (`Poitiers` absent everywhere in unit!) | **AMBER (W11)** | **$0.00 TTS** (`L1` / mock bank); add Crécy (1346) mention to `L1 B4` on refresh |
| **Minor WWII Labels** | `Second Great Fire` (29 Dec 1940), `Baby Blitz` (in heading, prose says `"Little Blitz"`), `RASC` acronym | In other fields / prose heading | **GREEN / trivial** | Optional polish only |

**Summary of Delta TTS Scope (Highest-ROI Paper 1 Refresh):** **6–8 targeted blocks** (`L2 B2` *mercenaries*, `L1 B4` *Crécy 1346*, `L10 B5` *concentration camps*, `L16 B4` *19,240 killed* comparison fix, `L17 B2` remove stray *docks*, `L19 B2` *Davis→Davies*, `L21 B3` double *moat*, `L22 B2` *Keep Calm* accuracy). Broad density lift (`88w→105w`) can wait unless doing a full Warfare edition refresh.

---

## 4. Recommended Action Plan (Awaiting User Sign-Off)

No files have been modified beyond this audit report. Proposed phased sequence:

1. **Wave A — Immediate `$0.00 TTS` Zero-Cost Bridge (All 4 Units):**
   - Update `exam_practice`, `mock_exam_bank_*.js`, and `sources` context notes for every **RED** and **AMBER** stimulus bullet above (`Reformation`, `mercenaries`, `colonies in North America`, `Hippocrates`, `Landsteiner`, `Doll & Hill`, `VAD`, `concentration camps`, `growth of socialism in Whitechapel`, `Crécy`, `CUKC`).
2. **Wave B — Surgical Delta Studio TTS Refresh (Approx. `18` blocks total across Paper 1):**
   - **`warfare_british_society` (8 blocks, highest urgency):** `L2 B2`, `L1 B4`, `L10 B5`, `L16 B4`, `L17 B2`, `L19 B2` (*Davies*), `L21 B3` (*moat*), `L22 B2` (*Keep Calm*).
   - **`edexcel_medicine` (8 blocks):** `L2 B2` (*Hippocrates*), `L5 B1/B3` + `L10 B2` (drop *Yersinia pestis*), `L20 B1` (*Doll & Hill*), `L21 B4` (*Battle of Arras, April 1917*), `L24 B4` (*VAD*), `L26 B1` (*Landsteiner, 1901*).
   - **`crime_punishment` (2 blocks):** `L5 B1` (*Reformation*), `L18 B5` (*SDF / socialism*).
   - **`migrants_britain` (0 blocks):** Leave untouched — already gold standard!
   - Run all **5 pre-TTS gates** + **6-surface freshness closeout** (`verify_unit_freshness.cjs <unit_id>`) + R2 syncs for every edited unit.
3. **Wave C — Optional Long-Term Density Uplift (Defer Unless Recompiling 28p Textbooks):**
   - Consider lifting `warfare_british_society` (`88.2w/B`) and `edexcel_medicine` (`93.5w/B`, especially `L13` Nightingale `434w`) toward `105–115w/B` only when scheduling a major edition update.
