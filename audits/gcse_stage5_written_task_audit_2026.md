# GCSE Stage-5 Written Task Audit Report (2026)

- **Scope:** All **41 active GCSE units** (1855 lesson questions) + **Mock Exam Banks** (754 extra questions)
- **Mode:** Strictly Read-Only Diagnostic (zero edits to `data/`, `src/`, `public/`, or PDFs)

## 1. Executive Summary

- **Schema Split (`ARRAY` vs `OBJECT`):** **0 units** use `ARRAY`, while **41 units** use `OBJECT`.
- **Stage-5 Renderer Unification:** **37 Edexcel/AQA units** and **4/4 OCR units** run on unified `stage5_exam_renderer.js` (OCR `J198` via `ancient_lesson_renderer.js`, with timers, Projector Mode, scaffolding drawers, and tiered model tabs).
- **Legacy Double-Renderer (`lesson.tasks`):** **0 units** carry `lesson.tasks`.
- **Missing Pupil Scaffolding:** **0 units** lack full `scaffolding` coverage.
- **Missing Examiner Tips:** **0 units** lack full `examiner_tip` coverage.
- **Hardcoded Workbook Badge Fallback:** **0 units** omit explicit `inWorkbook` flags.
- **Tariff / Command-Stem / SPaG Drift:** **0 units** have explicit tariff, SPaG, or legacy-stem flags; **3 units** are missing at least one official paper question family in `lesson.exam_practice`.
- **Upgraded Outward Spec-Lock (Lowercase Loophole Closed):**
  - Capitalised off-spec terms: **7 units**
  - Off-spec parenthetical sub-constraints (e.g. `(including shell shock)`): **6 units**
  - Lowercase off-spec historical noun phrases: **40 units**
  - Over-narrowed sub-focus stems: **5 units**

## 2. Cross-Board Uniformity Matrix

| Unit ID | Code | Renderer | Shape | Qs | Legacy `tasks` | `scaff` | `tip` | `tiers` | `ms` | `inWb` | Marks Present | Tariff/Stem Flags | Lowercase Spec Hits |
| :--- | :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- | ---: | ---: |
| `cme_new` | P5 | Shared | OBJECT | 40 | 0 | 40/40 | 40/40 | 40/40 | 0/40 | 40/40 | 4m×25, 8m×15 | 0 | 1 |
| `gcse_cold_war` | P4 | Shared | OBJECT | 46 | 0 | 46/46 | 46/46 | 46/46 | 0/46 | 46/46 | 4m×21, 8m×25 | 0 | 2 |
| `edexcel_medicine` | 11 | Shared | OBJECT | 70 | 0 | 70/70 | 70/70 | 70/70 | 0/70 | 70/70 | 2m×6, 4m×38, 8m×6, 12m×11, 16m×9 | 0 | 27 |
| `eee` | B4 | Shared | OBJECT | 64 | 0 | 64/64 | 64/64 | 64/64 | 0/64 | 64/64 | 2m×44, 12m×10, 16m×10 | 0 | 0 |
| `weimar_nazi_germany` | 31 | Shared | OBJECT | 72 | 0 | 72/72 | 72/72 | 72/72 | 0/72 | 72/72 | 4m×32, 8m×16, 12m×16, 16m×8 | 0 | 6 |
| `usa` | 33 | Shared | OBJECT | 69 | 0 | 69/69 | 69/69 | 69/69 | 0/69 | 69/69 | 4m×30, 8m×16, 12m×16, 16m×7 | 0 | 16 |
| `crime_punishment` | 10 | Shared | OBJECT | 52 | 0 | 52/52 | 52/52 | 52/52 | 0/52 | 52/52 | 2m×4, 4m×26, 8m×4, 12m×12, 16m×6 | 0 | 21 |
| `warfare_british_society` | 12 | Shared | OBJECT | 78 | 0 | 78/78 | 78/78 | 78/78 | 0/78 | 78/78 | 2m×6, 4m×46, 8m×6, 12m×11, 16m×9 | 0 | 37 |
| `migrants_britain` | 13 | Shared | OBJECT | 68 | 0 | 68/68 | 68/68 | 68/68 | 0/68 | 68/68 | 2m×4, 4m×40, 8m×4, 12m×12, 16m×8 | 0 | 17 |
| `anglo_saxon_norman` | B1 | Shared | OBJECT | 35 | 0 | 35/35 | 35/35 | 35/35 | 0/35 | 35/35 | 4m×21, 12m×8, 16m×6 | 0 | 5 |
| `richard_and_john` | B2 | Shared | OBJECT | 35 | 0 | 35/35 | 35/35 | 35/35 | 0/35 | 35/35 | 4m×20, 12m×11, 16m×4 | 0 | 5 |
| `henry_viii_ministers` | B3 | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 4m×21, 12m×9, 16m×6 | 0 | 2 |
| `american_west` | P3 | Shared | OBJECT | 38 | 0 | 38/38 | 38/38 | 38/38 | 0/38 | 38/38 | 4m×21, 8m×17 | 0 | 8 |
| `russia_soviet_union` | 30 | Shared | OBJECT | 48 | 0 | 48/48 | 48/48 | 48/48 | 0/48 | 48/48 | 4m×24, 8m×4, 12m×16, 16m×4 | 0 | 5 |
| `maos_china` | 32 | Shared | OBJECT | 48 | 0 | 48/48 | 48/48 | 48/48 | 0/48 | 48/48 | 4m×24, 8m×4, 12m×16, 16m×4 | 0 | 14 |
| `ocr_persian_empire` | J198/01-A | Shared | OBJECT | 60 | 0 | 60/60 | 60/60 | 60/60 | 0/60 | 60/60 | 4m×12, 6m×12, 10m×12, 15m×12, 20m×12 | 0 | 15 |
| `ocr_alexander` | J198/01-D | Shared | OBJECT | 60 | 0 | 60/60 | 60/60 | 60/60 | 0/60 | 60/60 | 5m×36, 10m×12, 20m×12 | 0 | 21 |
| `ocr_foundations_of_rome` | J198/02-A | Shared | OBJECT | 60 | 0 | 60/60 | 60/60 | 60/60 | 0/60 | 60/60 | 4m×12, 6m×12, 10m×12, 15m×12, 20m×12 | 0 | 12 |
| `ocr_cleopatra` | J198/02-C | Shared | OBJECT | 60 | 0 | 60/60 | 60/60 | 60/60 | 0/60 | 60/60 | 5m×36, 10m×12, 20m×12 | 0 | 7 |
| `aqa_germany` | 8145/1A/B | Shared | OBJECT | 51 | 0 | 51/51 | 51/51 | 51/51 | 0/51 | 51/51 | 4m×26, 8m×12, 12m×13 | 0 | 3 |
| `aqa_conflict_interwar` | 8145/1B/B | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 4m×12, 8m×6, 12m×6, 16m×12 | 0 | 7 |
| `aqa_conflict_ww1` | 8145/1B/A | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 4m×12, 8m×6, 12m×6, 16m×12 | 0 | 8 |
| `aqa_cold_war` | 8145/1B/C | Shared | OBJECT | 33 | 0 | 33/33 | 33/33 | 33/33 | 0/33 | 33/33 | 4m×6, 8m×10, 12m×5, 16m×12 | 0 | 1 |
| `aqa_conflict_asia` | 8145/1B/D | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 4m×12, 8m×11, 12m×9, 16m×4 | 0 | 8 |
| `aqa_health_people` | 8145/2A/A | Shared | OBJECT | 34 | 0 | 34/34 | 34/34 | 34/34 | 0/34 | 34/34 | 8m×29, 16m×5 | 0 | 2 |
| `aqa_elizabethan_england` | 8145/2B/C | Shared | OBJECT | 35 | 0 | 35/35 | 35/35 | 35/35 | 35/35 | 35/35 | 8m×32, 16m×3 | 0 | 3 |
| `aqa_america_opportunity` | 8145/1A/D | Shared | OBJECT | 48 | 0 | 48/48 | 48/48 | 48/48 | 0/48 | 48/48 | 4m×24, 8m×13, 12m×11 | 0 | 14 |
| `aqa_norman_england` | 8145/2B/A | Shared | OBJECT | 39 | 0 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 8m×36, 16m×3 | 0 | 6 |
| `aqa_power_people` | 8145/2A/B | Shared | OBJECT | 44 | 0 | 44/44 | 44/44 | 44/44 | 0/44 | 44/44 | 8m×40, 16m×4 | 0 | 4 |
| `aqa_migration_empires` | 8145/2A/C | Shared | OBJECT | 28 | 0 | 28/28 | 28/28 | 28/28 | 0/28 | 28/28 | 8m×24, 16m×4 | 0 | 9 |
| `cie_20c_core` | 0470/0977 Option B | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 4m×12, 6m×11, 7m×3, 9m×2, 10m×8 | 0 | 7 |
| `cie_germany` | 0470/0977 Depth B | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 4m×12, 6m×8, 10m×8, 15m×4, 25m×4 | 0 | 7 |
| `cie_russia` | 0470/0977 Depth C | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 4m×12, 6m×12, 10m×12 | 0 | 8 |
| `cie_usa` | 0470/0977 Depth D | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 4m×12, 6m×12, 10m×12 | 0 | 7 |
| `cie_ww1` | 0470/0977 Depth A | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 4m×12, 6m×12, 10m×12 | 0 | 11 |
| `igcse_edexcel_germany` | 4HI1/01 Opt 3 | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 6m×12, 8m×12, 16m×12 | 0 | 10 |
| `igcse_edexcel_cold_war` | 4HI1/01 Opt 6 | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 6m×12, 8m×12, 16m×12 | 0 | 16 |
| `igcse_edexcel_ussr` | 4HI1/01 Opt 5 | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 6m×12, 8m×12, 16m×12 | 0 | 9 |
| `igcse_edexcel_usa` | 4HI1/02 Opt A4 | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 6m×12, 8m×12, 16m×12 | 0 | 10 |
| `igcse_edexcel_medicine` | 4HI1/02 Opt B2 | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 6m×12, 8m×12, 16m×12 | 0 | 13 |
| `igcse_edexcel_ww1` | 4HI1/02 Opt A1 | Shared | OBJECT | 36 | 0 | 36/36 | 36/36 | 36/36 | 0/36 | 36/36 | 6m×12, 8m×12, 16m×12 | 0 | 8 |

## 3. Pearson Edexcel (`1HI0`, 15 Units)

### `cme_new` (P5) — 40 lesson Qs | 28 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (1 questions flagged):**
  - `lesson_12`: `superpower involvement` — _Explain one consequence of the 1973–74 oil crisis for superpower involvement in the Middle East. [4 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 5 spec-alignment hits
  - Mock `lesson_1`: `conflicting demands` — _Explain one consequence of conflicting demands over immigration within the British Mandate (1945–47)._
  - Mock `lesson_6`: `immediately following` — _Explain one consequence of Israel's consolidation of control of the occupied territories in the years immediately follow_
  - Mock `lesson_11`: `diplomatic shift` — _Write a narrative account analysing the key events of the First Palestinian Intifada and Arafat’s diplomatic shift in 19_
  - Mock `lesson_12`: `back channel`, `channel negotiations` — _Explain one consequence of the secret Oslo back-channel negotiations in 1993._

### `gcse_cold_war` (P4) — 46 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (2 questions flagged):**
  - `lesson_11`: `reduced superpower` — _2. Write a narrative account analysing the key events in how Reagan and Gorbachev reduced superpower tensions in the years 1985–89. [8 marks_
  - `lesson_11`: `reducing superpower` — _3. Explain the importance of Reagan and Gorbachev for reducing superpower tensions in the years 1985–89. [8 marks]_

### `edexcel_medicine` (11) — 70 lesson Qs | 52 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (27 questions flagged):**
  - `lesson_2_3`: `anatomical training` — _Explain one way in which methods of anatomical training in the Renaissance (c1500–c1700) were similar to anatomical training in the nineteen_
  - `lesson_2_3`: `human anatomy` — _Explain why Vesalius made significant breakthroughs in the understanding of human anatomy in the period c1500–c1700. [12 marks]_
  - `lesson_2_4`: `human body` — _Explain one way in which ideas about the human body in the Renaissance (c1500–c1700) were different from the Medieval period (c1250–c1500). _
  - `lesson_3_4`: `surgical operations` — _Explain one way in which surgical operations in the early nineteenth century before 1846 were similar to surgery in the Medieval period. [4 _
  - `lesson_4_1`: `investigating disease` — _Explain one way in which scientific methods for investigating disease causes in the late twentieth century (c1950–c2000) were different from_
  - `lesson_4_2`: `diagnosing illness` — _Explain one way in which methods of diagnosing illness in the late twentieth century in the period c1970–present were different from methods_
  - `lesson_4_3`: `healthcare access` — _Explain one way in which healthcare access in Britain after 1948 was different from healthcare access in the 1930s. [4 marks]_
  - `lesson_4_4`: `mass produced` — _Explain why penicillin was successfully developed and mass-produced in the period 1928–1945. [12 marks]_
  - _...and 19 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 26 spec-alignment hits
  - Mock `lesson_1_3`: `disease focused`, `restoring humoural`, `humoural balance` — _Explain why medieval treatments for disease focused primarily on restoring humoural balance in the period c1250–c1500._
  - Mock `lesson_1_4`: `hindered medical` — _‘Religious beliefs helped rather than hindered medical care and knowledge in medieval England (c1250–c1500).’ How far do_
  - Mock `lesson_1_5`: `epidemic disease` — _Explain why responses to epidemic disease, including the Black Death (1348–49), were largely ineffective in the period c_
  - Mock `lesson_2_1`: `medical communication` — _Explain why medical communication and anatomical enquiry improved during the Medical Renaissance in England (c1500–c1700_

### `eee` (B4) — 64 lesson Qs | 24 mock bank Qs
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 4 spec-alignment hits
  - Mock `lesson_1_2`: `settlement settled` — _‘Elizabeth’s religious settlement (1559) settled religious divisions in England.’ How far do you agree? Explain your ans_
  - Mock `lesson_1_3`: `settlement posed` — _Explain why challenges to the religious settlement posed only a limited threat to Elizabeth in the years 1559–69._
  - Mock `lesson_3_3`: `prompting voyages` — _(a) Describe one feature of factors prompting voyages of discovery, 1558–88. [2 marks] (b) Describe one feature of the d_
  - Mock `lesson_3_4`: `causes of the attempted colonisation of Virginia.`, `prompting voyages` — _(a) Describe one feature of factors prompting voyages of discovery, 1558–88. [2 marks] (b) Describe one feature of the c_

### `weimar_nazi_germany` (31) — 72 lesson Qs | 33 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (6 questions flagged):**
  - `lesson_1_3`: `standing recovered` — _Explain why the German economy and international standing recovered in the years 1924–1929. [12 marks]_
  - `lesson_1_3`: `diplomatic recovery` — _Question 3(a): Study Sources B and C. How useful are Sources B and C for an enquiry into the economic and diplomatic recovery of the Weimar _
  - `lesson_3_1`: `dismantled democracy`, `party dictatorship` — _Question 3(a): Study Sources B and C. How useful are Sources B and C for an enquiry into how Hitler dismantled democracy and established a o_
  - `lesson_4_1`: `propaganda aimed` — _Give two things you can infer from Source A about Nazi propaganda aimed at German mothers._
  - `lesson_4_2`: `physical training` — _Give two things you can infer from Source B about physical training in the Hitler Youth._
  - `lesson_4_2`: `training young` — _Question 3(a): Study Sources B and C. How useful are Sources B and C for an enquiry into Nazi aims and methods in training young people in t_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 3 spec-alignment hits
  - Mock `lesson_1_2`: `economy collapsed` — _Explain why the German economy collapsed into hyperinflation in 1923._
  - Mock `lesson_2_4`: `conservative elites` — _Give two things you can infer from Source A about why conservative elites supported appointing Hitler as Chancellor in 1_
  - Mock `lesson_3_3`: `radio propaganda` — _Give two things you can infer from Source A about the purpose of Nazi use of media and radio propaganda in Nazi Germany._

### `usa` (33) — 69 lesson Qs | 47 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (16 questions flagged):**
  - `lesson_1_1`: `legal segregation` — _1. Give two things you can infer from Source A about legal segregation in the American South in the early 1950s. [4 marks]_
  - `lesson_1_2`: `students attempting` — _1. Give two things you can infer from Source A about the opposition faced by Black students attempting to desegregate Southern schools in 19_
  - `lesson_1_2`: `school desegregation` — _Question 3(a): Study Sources B and C. How useful are Sources B and C for an enquiry into white opposition to school desegregation in the Sou_
  - `lesson_1_4`: `racial violence`, `terror inflicted` — _1. Give two things you can infer from Source A about the racial violence and terror inflicted on Black Americans in the South in 1955. [4 ma_
  - `lesson_1_4`: `rights slowed` — _Question 3(a): Study Sources B and C. How useful are Sources B and C for an enquiry into the reasons why opposition to civil rights slowed p_
  - `lesson_1_4`: `rights slowed` — _Question 3(b): Study Interpretations 1 and 2. They give different views about the reasons why opposition to civil rights slowed progress in _
  - `lesson_1_4`: `rights slowed` — _Question 3(c): Suggest one reason why Interpretations 1 and 2 give different views about the reasons why opposition to civil rights slowed p_
  - `lesson_2_1`: `rights demonstrators`, `lunch counter`, `counter sit`, `sit ins` — _1. Give two things you can infer from Source A about the discipline of civil rights demonstrators during the lunch counter sit-ins (1960). [_
  - _...and 8 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 11 spec-alignment hits
  - Mock `lesson_1_2`: `school desegregation`, `desegregation met` — _Explain why school desegregation met with significant opposition in the years 1954–57._
  - Mock `lesson_1_4`: `oppose civil` — _Give two things you can infer from Source A about the methods used by White Citizens' Councils to oppose civil rights in_
  - Mock `lesson_2_1`: `rights volunteers` — _Give two things you can infer from Source A about the dangers faced by civil rights volunteers during the Freedom Summer_
  - Mock `lesson_2_2`: `rights demonstrators` — _Give two things you can infer from Source A about the response of the police to civil rights demonstrators in Birmingham_

### `crime_punishment` (10) — 52 lesson Qs | 44 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (21 questions flagged):**
  - `lesson_1_1`: `community involvement` — _Q3. Explain one way in which community involvement in law enforcement in Anglo-Saxon England (c1000–1066) was similar to community involveme_
  - `lesson_1_1`: `religion played` — _Q4. Explain why local communities and religion played such a central role in Anglo-Saxon law enforcement and trials, c1000–1066. You may use_
  - `lesson_2_1`: `shielding criminals` — _Q3. Explain one way in which attitudes towards the Church’s role in shielding criminals in early modern England (c1500–c1700) differed from _
  - `lesson_2_1`: `prominent crimes` — _Q4. Explain why heresy and treason became such prominent crimes against authority in sixteenth- and early seventeenth-century England. You m_
  - `lesson_2_2`: `poor offenders` — _Q3. Explain one way in which the treatment of vagabondage in sixteenth-century England was similar to the treatment of poor offenders in nin_
  - `lesson_2_2`: `crime concern` — _Q4. Explain why vagabondage became such a major crime concern for authorities and communities in sixteenth-century England. You may use the _
  - `lesson_2_3`: `punishments like`, `like transportation` — _Q4. Explain why the Gunpowder Plotters of 1605 were punished so harshly and why new punishments like transportation were introduced in the s_
  - `lesson_2_4`: `swimming test`, `cold water` — _Q3. Explain one way in which the swimming test used during the 1645–47 witch-hunts was similar to trial by cold water in medieval England be_
  - _...and 13 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 24 spec-alignment hits
  - Mock `lesson_1_1`: `violent crimes` — _Explain one way in which the Saxon Wergild in Anglo-Saxon England (c1000–1066) was different from how violent crimes and_
  - Mock `lesson_1_1`: `village communities`, `communities mattered`, `enforcing law` — _‘Local village communities mattered far more than royal authority in enforcing law and order in Anglo-Saxon England, c10_
  - Mock `lesson_1_2`: `smuggling tobacco` — _Explain one way in which public attitudes towards breaking William I’s Forest Laws in Norman England were similar to att_
  - Mock `lesson_1_3`: `royal courts` — _Explain one way in which royal courts in later medieval England (1154–1500) were different from courts in Anglo-Saxon En_

### `warfare_british_society` (12) — 78 lesson Qs | 22 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (37 questions flagged):**
  - `lesson_2`: `civilian militia`, `militia readiness` — _3. Explain one way in which the training of ordinary combatants in c1350 was similar to civilian militia readiness in c1500. [4 marks]_
  - `lesson_2`: `recruitment shifted`, `shifted away` — _4. Explain why medieval recruitment shifted away from the feudal army after 1300. [12 marks]_
  - `lesson_4`: `decisive victories` — _Explain why English armies won decisive victories against larger forces at Falkirk (1298) and Agincourt (1415). [12 marks]_
  - `lesson_5`: `infantry weapons` — _3. Explain one way in which infantry weapons changed between c1500 and c1700. [4 marks]_
  - `lesson_7`: `civilian hardship` — _3. Explain one way in which the impact of war on civilians in c1350 was similar to civilian hardship in the 1640s. [4 marks]_
  - `lesson_7`: `free quarter` — _5. ‘Requisitioning and free quarter caused greater suffering for English civilians in the years 1642–51 than recruitment did.’ How far do yo_
  - `lesson_8`: `infantry combat` — _Explain one way in which infantry combat in 1645 differed from infantry combat by 1700. [4 marks]_
  - `lesson_8`: `decisive victory` — _Explain why Parliament’s New Model Army won a decisive victory at the Battle of Naseby (1645). [12 marks]_
  - _...and 29 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 7 spec-alignment hits
  - Mock `lesson_7`: `worst hardship`, `hardship experienced` — _‘Requisitioning was the worst hardship experienced by English civilians during the Civil Wars (1642–51).’ How far do you_
  - Mock `lesson_12`: `heavy cavalry`, `cavalry losses`, `losses occurred` — _Explain why heavy cavalry losses occurred at the Battle of Balaclava in 1854._
  - Mock `lesson_16`: `maintain peace` — _Explain why British forces found it difficult to maintain peace in Iraq after the swift 2003 invasion._
  - Mock `lesson_17`: `civil defence`, `defence preparations` — _1(a) Describe one feature of London’s civil defence preparations in 1939. [2 marks] 1(b) Describe one feature of London’_

### `migrants_britain` (13) — 68 lesson Qs | 20 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (17 questions flagged):**
  - `lesson_2`: `monarchs welcomed` — _3. Explain one way in which the reasons why monarchs welcomed Jewish migrants (c1070–1200) were similar to the reasons why monarchs welcomed_
  - `lesson_2`: `craftsmen migrated` — _4. Explain why European traders, bankers, and craftsmen migrated to England in the period c1070–c1500. [12 marks]_
  - `lesson_4`: `weaver settlement` — _3. Explain one way in which Viking settlement in ninth- and tenth-century York was similar to Flemish weaver settlement in fourteenth-centur_
  - `lesson_4`: `migrants settled` — _5. ‘Economic opportunity was the main reason why Viking migrants settled in the city of York between 866 and 1066.’ How far do you agree? Ex_
  - `lesson_8`: `minority migrant` — _Explain one way in which the experience of migrants from Africa in sixteenth-century England was different from the experience of other mino_
  - `lesson_12`: `toward migration` — _Explain one way in which the role of the government toward migration in c1826–1900 was different from the role of the monarchy in c1550–1700_
  - `lesson_12`: `diverse centre` — _Explain why Liverpool grew into such a major and diverse centre of migration during the nineteenth century. [12 marks]_
  - `lesson_15`: `colour bar` — _4. Explain why the equal rights campaign in Bristol in the mid-twentieth century (1963) succeeded in ending the colour bar. [12 marks]_
  - _...and 9 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 13 spec-alignment hits
  - Mock `lesson_1`: `causes of Viking migration in`, `causes of Norman migration in` — _Explain one way in which the causes of Viking migration in the ninth century were similar to the causes of Norman migrat_
  - Mock `lesson_2`: `migrants settled` — _‘The need for royal finance was the main reason why European migrants settled in medieval England between c1070 and c150_
  - Mock `lesson_3`: `migrant communities`, `communities sometimes`, `sometimes experienced`, `experienced hostility` — _Explain why medieval Jewish and European migrant communities sometimes experienced hostility in England between c1190 an_
  - Mock `lesson_5`: `migrants arrived` — _Explain why new groups of migrants arrived in England in the period c1500–c1700._

### `anglo_saxon_norman` (B1) — 35 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (5 questions flagged):**
  - `lesson_1`: `maintain law` — _2. Explain why Anglo-Saxon communities were largely able to maintain law and order around c1060. [12 marks]_
  - `lesson_8`: `bailey castles` — _1(a) Describe one feature of motte-and-bailey castles in Norman England. [2 marks] 1(b) Describe one feature of motte-and-bailey castles in _
  - `lesson_9`: `feudal knight` — _1(a) Describe one feature of feudal knight service in Norman England. [2 marks] 1(b) Describe one feature of feudal knight service in Norman_
  - `lesson_12`: `feudal knight` — _1(a) Describe one feature of feudal knight service in Norman England. [2 marks] 1(b) Describe one feature of feudal knight service in Norman_
  - `lesson_12`: `aristocratic culture` — _1(a) Describe one feature of Norman aristocratic culture and language after 1066. [2 marks] 1(b) Describe one feature of Norman aristocratic_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 5 spec-alignment hits
  - Mock `lesson_1`: `law enforcement` — _Describe two features of Anglo-Saxon local law enforcement in c1060._
  - Mock `lesson_3`: `papal backing`, `strong position` — _‘William of Normandy’s preparations and papal backing were the main reason why he was in such a strong position when he _
  - Mock `lesson_4`: `earls submitted` — _Explain why the English earls submitted to William of Normandy in 1066 after the Battle of Hastings._
  - Mock `lesson_5`: `bailey castles` — _Describe two features of Norman motte-and-bailey castles built after 1066._

### `richard_and_john` (B2) — 35 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (5 questions flagged):**
  - `lesson_2`: `deeper distrust` — _2. Explain why King John faced far deeper distrust from English and French nobles than Richard I had done. [12 marks]_
  - `lesson_3`: `governed while` — _1(a) Describe one feature of how England was governed while King Richard I was absent, 1189–99. [2 marks] 1(b) Describe one feature of how E_
  - `lesson_4`: `antisemitic pogroms` — _2. Explain why antisemitic pogroms broke out across England between 1189 and 1190. [12 marks]_
  - `lesson_4`: `raised revenue` — _1(a) Describe one feature of how King John raised revenue from his subjects between 1199 and 1214. [2 marks] 1(b) Describe one feature of ho_
  - `lesson_7`: `releasing him` — _2. Explain why King Richard I was captured in 1192 and why releasing him placed such a severe burden on England. [12 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 1 spec-alignment hits
  - Mock `lesson_7`: `ransom terms` — _Describe two features of the ransom terms for releasing King Richard I in 1193–94._

### `henry_viii_ministers` (B3) — 36 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (2 questions flagged):**
  - `lesson_4`: `enclosure commissions` — _1(a) Describe one feature of Wolsey’s enclosure commissions (1517). [2 marks] 1(b) Describe one feature of Wolsey’s enclosure commissions (1_
  - `lesson_6`: `living male`, `male heir` — _3. ‘Anne Boleyn’s failure to produce a living male heir was the main reason for her fall in May 1536.’ How far do you agree? Explain your an_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 2 spec-alignment hits
  - Mock `lesson_3`: `greater diplomatic` — _‘The Treaty of London (1518) was a far greater diplomatic success for Wolsey and Henry VIII than the Field of the Cloth _
  - Mock `lesson_11`: `gentry benefited` — _‘The gentry benefited more than any other group from the Dissolution of the Monasteries.’ How far do you agree? Explain _

### `american_west` (P3) — 38 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (8 questions flagged):**
  - `lesson_1`: `white settlers` — _3. Explain the importance of Indigenous beliefs about land and nature for relations with white settlers. [8 marks]_
  - `lesson_3`: `mining towns` — _1(a). Explain one consequence of rapid population growth in early California mining towns. [4 marks]_
  - `lesson_3`: `vigilance committees` — _1(b). Explain one consequence of setting up vigilance committees in the 1850s. [4 marks]_
  - `lesson_3`: `vigilance committees` — _Write a narrative account analysing the key events in the growth of lawlessness and vigilance committees in California in the years 1848–56._
  - `lesson_6`: `railhead cow`, `cow town` — _Explain one consequence of McCoy’s establishment of Abilene as a railhead cow town in 1867. [4 marks]_
  - `lesson_7`: `cow towns` — _1(a). Explain one consequence of the growth of cow towns such as Abilene in the years 1867–72. [4 marks]_
  - `lesson_7`: `establish law` — _Write a narrative account analysing the key events in attempts to establish law and order in Abilene in the years 1870–72. [8 marks]_
  - `lesson_12`: `reservation boarding`, `boarding schools`, `reservation courts` — _Explain one consequence of off-reservation boarding schools and reservation courts in the 1880s for Indigenous peoples. [4 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 4 spec-alignment hits
  - Mock `lesson_3`: `mining camps` — _Explain one consequence of rapid population growth in California mining camps after 1849 for law and order._
  - Mock `lesson_6`: `range ranching` — _Explain one consequence of Iliff’s development of open-range ranching on the Plains from 1866._
  - Mock `lesson_7`: `cowboys arriving`, `cattle towns` — _Explain one consequence of cowboys arriving in cattle towns such as Abilene for law and order in settlements._
  - Mock `lesson_8`: `immediate aftermath` — _Write a narrative account analysing the key events of the Sand Creek Massacre (1864) and its immediate aftermath._

### `russia_soviet_union` (30) — 48 lesson Qs | 48 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (5 questions flagged):**
  - `lesson_3_4`: `school pupils` — _Give two things you can infer from Source D about life for school pupils under the Cult of Stalin during the 1930s. [4 marks]_
  - `lesson_3_4`: `youth organisations`, `history books` — _Explain why control over schools, youth organisations and history books was vital to maintaining Stalin’s dictatorship. [12 marks]_
  - `lesson_4_1`: `catastrophic famine`, `livestock losses` — _Explain why collectivisation led to catastrophic famine and livestock losses between 1929 and 1933. [12 marks]_
  - `lesson_4_3`: `urban housing` — _Give two things you can infer from Source D about urban housing in 1930s Soviet cities. [4 marks]_
  - `lesson_4_3`: `urban gains` — _Explain why living and working conditions worsened for many ordinary Soviet citizens during the 1930s despite some urban gains. [12 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 5 spec-alignment hits
  - Mock `lesson_3_4`: `school pupils` — _Give two things you can infer from Source D about life for school pupils in the USSR during the 1930s._
  - Mock `lesson_3_4`: `youth organisations`, `history books` — _Explain why control over schools, youth organisations and history books was vital to maintaining Stalin’s dictatorship._
  - Mock `lesson_4_1`: `catastrophic famine`, `livestock losses` — _Explain why collectivisation led to catastrophic famine and livestock losses between 1929 and 1933._
  - Mock `lesson_4_3`: `urban housing` — _Give two things you can infer from Source D about urban housing in 1930s Soviet cities._

### `maos_china` (32) — 48 lesson Qs | 48 mock bank Qs
- **Over-Narrowed Sub-Focus Stems (3):**
  - `lesson_4`: `causes of success of Mao and the CCP in` — _Study Sources B and C. How useful are Sources B and C for an enquiry into the causes of success of Mao and the CCP in the Civil War, 1945–49_
  - `lesson_4`: `causes of success of Mao and the CCP in` — _Study Interpretations 1 and 2. They give different views about the causes of success of Mao and the CCP in the Civil War, 1945–49. What is t_
  - `lesson_4`: `causes of success of Mao and the CCP in` — _Suggest one reason why Interpretations 1 and 2 give different views about the causes of success of Mao and the CCP in the Civil War, 1945–49_
- **Lowercase Off-Spec Noun Phrases (11 questions flagged):**
  - `lesson_1`: `entering towns` — _Give two things you can infer from Source A about how the PLA behaved when entering towns and cities in 1949._
  - `lesson_2`: `establish strong` — _Explain why the CCP was able to establish strong government control across China between 1949 and 1954._
  - `lesson_3`: `alleged opponents` — _Give two things you can infer from Source A about how the CCP treated alleged opponents in 1951._
  - `lesson_5`: `trials worked` — _Give two things you can infer from Source C about how land-reform trials worked during attacks on landlordism._
  - `lesson_5`: `land redistribution` — _Explain why agriculture changed from land redistribution (1950) to enforced collectivisation by 1957._
  - `lesson_6`: `rapid industrial` — _Explain why the first Five-Year Plan achieved rapid industrial growth between 1953 and 1957._
  - `lesson_8`: `industrial recovery` — _Give two things you can infer from Source A about China’s industrial recovery in the 1960s._
  - `lesson_9`: `supporters justified`, `justified attacking` — _Give two things you can infer from Source A about how Mao’s supporters justified attacking Liu Shaoqi and Deng Xiaoping._
  - _...and 3 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 14 spec-alignment hits
  - Mock `lesson_1`: `entering towns` — _Give two things you can infer from Source A about how the PLA behaved when entering towns and cities in 1949._
  - Mock `lesson_2`: `establish strong` — _Explain why the CCP was able to establish strong government control across China between 1949 and 1954._
  - Mock `lesson_3`: `alleged opponents` — _Give two things you can infer from Source A about how the CCP treated alleged opponents in 1951._
  - Mock `lesson_4`: `causes of success of Mao and the CCP in` — _Study Sources B and C. How useful are Sources B and C for an enquiry into the causes of success of Mao and the CCP in th_

## 4. AQA GCSE History (`8145`, 11 Units)

### `aqa_germany` (8145/1A/B) — 51 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (3 questions flagged):**
  - `lesson_9`: `reduced unemployment` — _Q4. Describe two ways in which Nazi economic policies reduced unemployment between 1933 and 1939. [4 marks]_
  - `lesson_11`: `racial persecution` — _Q4. Describe two ways in which Nazi racial persecution affected disabled people, Roma and Sinti, and gay men between 1933 and 1945. [4 marks_
  - `lesson_12`: `students opposed` — _Q4. Describe two ways in which German young people or students opposed the Nazi regime. [4 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 1 spec-alignment hits
  - Mock `lesson_8`: `consolidated dictatorship` — _Which of the following was the more important reason why Hitler consolidated dictatorship by 1934: • the Reichstag Fire _

### `aqa_conflict_interwar` (8145/1B/B) — 36 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (7 questions flagged):**
  - `lesson_3`: `peace settlement` — _"The main weakness of the 1919–1920 Paris peace settlement was that it failed to satisfy the victorious Allies." How far do you agree with t_
  - `lesson_4`: `workable peace` — _"In the context of 1919, the Treaty of Versailles was the fairest and most workable peace the Big Three could achieve." How far do you agree_
  - `lesson_6`: `preferred domestic`, `domestic distractions` — _Source B suggests the USA preferred domestic distractions over joining the League of Nations. How do you know? Explain your answer using Sou_
  - `lesson_6`: `peacekeeping record` — _How useful are Sources C and E to a historian studying the peacekeeping record of the League of Nations in the early 1920s? Explain your ans_
  - `lesson_7`: `cooperation collapsed` — _"The Great Depression was the main reason international cooperation collapsed by 1933." How far do you agree with this statement? Explain yo_
  - `lesson_11`: `complete mistake` — _"Neville Chamberlain’s policy of Appeasement was a complete mistake." How far do you agree with this statement? Explain your answer. [16 mar_
  - `lesson_12`: `last long` — _Source A suggests the Nazi-Soviet Pact will not last long. How do you know? Explain your answer using Source A and your contextual knowledge_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 1 spec-alignment hits
  - Mock `lesson_3`: `wider peace` — _Write an account of how the wider peace treaties of 1919–1920 reshaped central Europe and created new sources of instabi_

### `aqa_conflict_ww1` (8145/1B/A) — 36 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (8 questions flagged):**
  - `lesson_1`: `rival camps` — _Write an account of how the Alliance System divided Europe into rival camps between 1894 and 1914. [8 marks]_
  - `lesson_2`: `pre 1914`, `1914 naval`, `naval arms`, `arms race` — _Source C criticises the pre-1914 naval arms race. How do you know? Explain your answer using Source C and your contextual knowledge. [4 mark_
  - `lesson_6`: `technological dangers` — _Source C shows that soldiers faced new technological dangers on the Western Front. How do you know? Explain your answer using Source C and y_
  - `lesson_6`: `break trench` — _"New weapons such as poison gas and tanks failed to break trench stalemate between 1914 and 1917." How far do you agree with this statement?_
  - `lesson_7`: `costly struggles` — _Write an account of how the Battles of Verdun and the Somme became costly struggles of attrition in 1916. [8 marks]_
  - `lesson_7`: `poor commander`, `needless slaughter` — _"General Haig was a poor commander whose tactics caused needless slaughter at the Somme and Passchendaele." How far do you agree with this s_
  - `lesson_10`: `desperate emergency` — _Source A shows Britain faced a desperate emergency during the 1918 German Spring Offensive. How do you know? Explain your answer using Sourc_
  - `lesson_12`: `collapsed suddenly` — _Source B shows that Kaiser Wilhelm II’s power collapsed suddenly during the German Revolution in November 1918. How do you know? Explain you_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 1 spec-alignment hits
  - Mock `lesson_7`: `pointless disaster` — _"The Battle of the Somme (1916) was a pointless disaster for Britain." How far do you agree with this statement? Explain_

### `aqa_cold_war` (8145/1B/C) — 33 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (1 questions flagged):**
  - `lesson_12`: `shifted toward` — _Q3. Write an account of how Cold War tension after 1968 shifted toward Détente and the SALT I Treaty in May 1972. [8 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 5 spec-alignment hits
  - Mock `lesson_1`: `wartime allies` — _Write an account of how ideological differences and events in 1945 turned wartime allies into Cold War rivals._
  - Mock `lesson_4`: `permanent division` — _Write an account of how the 1948–1949 Berlin Crisis led to the permanent division of Germany and formation of NATO._
  - Mock `lesson_6`: `involvement there` — _"The rise of the Vietcong in South Vietnam was the main reason for growing US involvement there between 1954 and 1963." _
  - Mock `lesson_7`: `technological advances`, `spaceflight intensified` — _Write an account of how technological advances in weapons and spaceflight intensified Cold War rivalry between 1949 and _

### `aqa_conflict_asia` (8145/1B/D) — 36 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (8 questions flagged):**
  - `lesson_2`: `defensive line` — _Source A suggests UN troops struggled to hold their defensive line in August 1950. How do you know? Explain your answer using Source A and y_
  - `lesson_5`: `stop communism`, `communism spreading` — _Source B supports American involvement in Indochina to stop communism spreading. How do you know? Explain your answer using Source B and you_
  - `lesson_7`: `massive aerial`, `aerial firepower` — _Source A shows the USA relied on massive aerial firepower in Vietnam. How do you know? [4 marks]_
  - `lesson_8`: `moral choices`, `blind unavoidable`, `unavoidable panic` — _Source D shows that American soldiers at My Lai faced moral choices rather than acting under blind unavoidable panic. How do you know? [4 ma_
  - `lesson_9`: `superpower diplomacy` — _Source B supports the view that President Nixon used Cold War superpower diplomacy to strengthen America’s position in Vietnam by 1972. How _
  - `lesson_10`: `class citizens`, `citizens united`, `united behind`, `behind anti` — _Source B opposes the claim that American working-class citizens united behind anti-war student protests in 1970–1972. How do you know? [4 ma_
  - `lesson_11`: `anti saigon`, `saigon negotiators`, `negotiators saw` — _Source D supports the view that Vietnamese anti-Saigon negotiators saw the 1973 Paris Peace Accords as a victory for Vietnamese independence_
  - `lesson_12`: `overwhelming aerial`, `aerial firepower` — _Source A shows the USA relied on overwhelming aerial firepower that struggled to defeat North Vietnam. How do you know? [4 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 1 spec-alignment hits
  - Mock `lesson_6`: `incident escalated` — _Write an account of how the 1963 Buddhist Crisis and the 1964 Gulf of Tonkin incident escalated US involvement in Vietna_

### `aqa_health_people` (8145/2A/A) — 34 lesson Qs | 16 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (2 questions flagged):**
  - `lesson_7`: `medical thinking` — _Q1. How useful is Source A to a historian studying changes in eighteenth-century medical thinking? Explain your answer using Source A and yo_
  - `lesson_12`: `industrial nineteenth` — _Q3. Compare medieval urban public health and industrial nineteenth-century public health before 1875. In what ways were they similar? [8 mar_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 3 spec-alignment hits
  - Mock `lesson_3`: `industrial towns` — _Explain two ways in which public health in medieval towns and public health in early nineteenth-century industrial towns_
  - Mock `lesson_9`: `antiseptic surgery` — _Explain two ways in which nineteenth-century antiseptic surgery under Joseph Lister and late nineteenth-century aseptic _
  - Mock `lesson_13`: `smallpox vaccination` — _Explain two ways in which the discovery and development of penicillin (1928–1944) and Edward Jenner’s smallpox vaccinati_

### `aqa_elizabethan_england` (8145/2B/C) — 35 lesson Qs | 13 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (3 questions flagged):**
  - `lesson_12`: `naval tactics` — _Q2. Explain what was important about naval tactics and technology in the defeat of the Spanish Armada (1588). [8 marks]_
  - `lesson_13`: `royal favourite` — _Q4 (2028). 2028 Historic Environment (Q4): "The main reason for building changes at Kenilworth Castle was to display Robert Dudley’s wealth _
  - `lesson_13`: `deserving poor` — _Q4 (2029). 2029 Historic Environment (Q4): "Lord Burghley’s Almshouses were built mainly out of genuine religious concern for the deserving _
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 3 spec-alignment hits
  - Mock `lesson_3`: `marriage diplomacy` — _Explain what was important about Queen Elizabeth I’s ‘Virgin Queen’ image and marriage diplomacy._
  - Mock `lesson_8`: `overseas trade` — _Write an account of how English voyages and overseas trade changed between the 1560s and 1600._
  - Mock `lesson_13`: `court patronage` — _2027 Historic Environment (Q4): "Political ambition and court patronage were the main reasons for the defeat of the Span_

### `aqa_america_opportunity` (8145/1A/D) — 48 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (14 questions flagged):**
  - `aqa_america_opportunity_l02`: `flapper lifestyle` — _Q6. Which of the following was more important in changing the lives of American women in the 1920s: • new jobs and the vote • the ‘flapper’ _
  - `aqa_america_opportunity_l03`: `drinking alcohol` — _Q4. Describe two reasons why Prohibition failed to stop Americans from drinking alcohol in the 1920s. [4 marks]_
  - `aqa_america_opportunity_l03`: `weak enforcement` — _Q6. Which of the following was the more important reason why Prohibition failed in America: • the rise of organised crime and corruption • t_
  - `aqa_america_opportunity_l04`: `experienced racism` — _Q4. Describe two ways in which African Americans experienced racism or racial tension during the 1920s. [4 marks]_
  - `aqa_america_opportunity_l04`: `white supremacy` — _Q6. Which of the following was the more important cause of intolerance in 1920s America: • fear of communism and immigration during the Red _
  - `aqa_america_opportunity_l05`: `presidential election` — _Q6. Which of the following was the more important reason why Herbert Hoover lost the 1932 presidential election: • his belief in ‘rugged ind_
  - `aqa_america_opportunity_l06`: `restoring confidence`, `relief jobs`, `passing permanent` — _Q6. Which of the following was the more important achievement of FDR’s New Deal: • restoring confidence in banks and creating relief jobs th_
  - `aqa_america_opportunity_l08`: `wartime mobilisation` — _Q5. In what ways were the lives of Americans affected by popular culture and wartime mobilisation between 1930 and 1945? Explain your answer_
  - _...and 6 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 5 spec-alignment hits
  - Mock `aqa_america_opportunity_l01`: `encourage business` — _Describe two Republican economic policies used to encourage business growth during the 1920s._
  - Mock `aqa_america_opportunity_l03`: `crime gangs`, `gangs profited` — _Describe two ways in which organised crime gangs profited from Prohibition between 1920 and 1933._
  - Mock `aqa_america_opportunity_l04`: `minority communities` — _In what ways were immigrants and minority communities affected by prejudice in 1920s America?_
  - Mock `aqa_america_opportunity_l08`: `saw greater`, `greater lasting` — _Which of the following groups saw greater lasting change during the Second World War (1941–1945): • American women on th_

### `aqa_norman_england` (8145/2B/A) — 39 lesson Qs | 15 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (6 questions flagged):**
  - `lesson_5`: `feudal landholding`, `inheritance laws` — _Explain what was important about feudal landholding and inheritance laws for Norman kings. [8 marks]_
  - `lesson_7`: `rural villages` — _Explain what was important about social and economic changes in rural villages under Norman rule. [8 marks]_
  - `lesson_10`: `parish churches` — _How convincing is Interpretation A about the impact of Norman rule on English cathedrals, parish churches, and education? Explain your answe_
  - `lesson_13`: `superior tactics` — _2027 Historic Environment (Q4): "The main reason William of Normandy won the Battle of Hastings was his superior tactics and leadership." Ho_
  - `lesson_13`: `crush rebellions` — _2028 Historic Environment (Q4): "The main reason for building the White Tower was to intimidate London and crush rebellions." How far does a_
  - `lesson_13`: `feudal status` — _2029 Historic Environment (Q4): "The main reason for founding and building Castle Acre Priory was to show the wealth and feudal status of th_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 2 spec-alignment hits
  - Mock `lesson_7`: `daily village` — _How convincing is Interpretation A about how much daily village life changed for English peasants after 1066? Explain yo_
  - Mock `lesson_13`: `aristocratic display` — _2029 Historic Environment (Q4): "Religious devotion and Cluniac monastic reform mattered more than aristocratic display _

### `aqa_power_people` (8145/2A/B) — 44 lesson Qs | 16 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (4 questions flagged):**
  - `lesson_2`: `reissued charters` — _Explain two ways in which Magna Carta (1215) and Henry III’s reissued charters (1217–1225) were different._
  - `lesson_9`: `parliamentary democracy` — _Explain the significance of the Great Reform Act (1832) in the development of parliamentary democracy in Britain._
  - `lesson_12`: `dockers strikes` — _Explain the significance of New Unionism, including the match girls’ and dockers’ strikes, in the development of workers’ rights._
  - `lesson_15`: `union disputes` — _Compare the 1926 General Strike with late 20th-century trade union disputes. In what ways were they similar?_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 4 spec-alignment hits
  - Mock `lesson_1`: `baronial constraints` — _Explain the significance of religious and baronial constraints on medieval kingship before Magna Carta (c1170–1215)._
  - Mock `lesson_7`: `radicalism inside` — _Explain the significance of political radicalism inside the New Model Army during the Civil War era (1647–1649)._
  - Mock `lesson_9`: `parliamentary democracy` — _Explain the significance of radical protest before 1832 for the Great Reform Act and parliamentary democracy in Britain._
  - Mock `lesson_15`: `union strikes` — _In what ways were the outcomes of the 1926 General Strike and late 20th-century trade union strikes similar?_

### `aqa_migration_empires` (8145/2A/C) — 28 lesson Qs | 16 mock bank Qs
- **Off-Spec Parenthetical Sub-Constraints (5):**
  - `lesson_4`: `(You should use examples from across Part 1.)` — _Has war been the main factor in shaping Britain’s medieval invasions, conquests, and identity between c790 and 1453? Explain your answer wit_
  - `lesson_8`: `(You should use examples from Parts 1 and 2.)` — _Has religion been the main factor in causing migration to and from Britain between c790 and c1800? Explain your answer with reference to rel_
  - `lesson_9`: `(1169–c1660)` — _Explain two ways in which British rule in India under the East India Company (1757–1856) and earlier English rule in Ireland (1169–c1660) we_
  - `lesson_12`: `(You should use examples from Parts 2 and 3.)` — _Has economic gain been the main factor in the growth of Britain’s overseas empires between c1500 and c1900? Explain your answer with referen_
  - `lesson_16`: `(Use examples from across your whole course.)` — _Has government been the main factor in shaping migration to and from Britain from c790 to the present day? Explain your answer with referenc_
- **Lowercase Off-Spec Noun Phrases (4 questions flagged):**
  - `lesson_5`: `sugar plantations` — _Explain the significance of the slave trade and sugar plantations in the economic and social development of Britain._
  - `lesson_12`: `overseas empires` — _Has economic gain been the main factor in the growth of Britain’s overseas empires between c1500 and c1900? Explain your answer with referen_
  - `lesson_14`: `migrants arriving` — _How useful is Source D (Sam King’s account) to an historian studying the experiences of Caribbean migrants arriving on Empire Windrush in 19_
  - `lesson_15`: `wider world` — _Explain the significance of the Falklands War (1982) for Britain’s relationship with the wider world and national identity._
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 4 spec-alignment hits
  - Mock `lesson_5`: `sugar slavery` — _Explain two ways in which Caribbean sugar slavery (c1627–1750) and medieval trade with France (c1154–1453) had different_
  - Mock `lesson_8`: `1760s–1850s` — _Explain two ways in which Huguenot migration (1685) and the Highland Clearances (1760s–1850s) were different._
  - Mock `lesson_11`: `trade routes` — _Explain the significance of Egypt (1869) and trade routes in driving British expansion across Africa._
  - Mock `lesson_14`: `grassroots civil`, `civil rights` — _Explain the significance of Empire Windrush (1948) and grassroots civil rights protests in shaping modern Britain._

## 5. OCR GCSE Ancient History (`J198`, 4 Units)

### `ocr_persian_empire` (J198/01-A) — 60 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (15 questions flagged):**
  - `lesson_1_2`: `him govern` — _Using details from Passage A and your own knowledge, explain how Cyrus’ attitude towards conquered peoples helped him govern and expand the _
  - `lesson_1_2`: `genuine respect` — _‘Cyrus’ policy of religious toleration was motivated purely by political calculation rather than genuine respect for other cultures.’ How fa_
  - `lesson_1_3`: `building programme` — _Outline the main features of Cyrus’ building programme at Pasargadae. [6 marks]_
  - `lesson_1_3`: `royal monuments`, `monuments reveal` — _Using details from Passage A and your own knowledge, explain what Cyrus’ military campaigns and royal monuments reveal about his priorities _
  - `lesson_1_3`: `brilliant battlefield`, `battlefield conqueror` — _‘Cyrus the Great was little more than a brilliant battlefield conqueror.’ How far do you agree with this view of Cyrus’ reign between 559 an_
  - `lesson_2_1`: `diplomatic skill` — _‘Egyptian weaknesses mattered more than Cambyses’ own military and diplomatic skill in explaining the Persian conquest of Egypt in 525 BC.’ _
  - `lesson_2_2`: `archaeological evidence` — _Outline what contemporary Egyptian archaeological evidence reveals about Cambyses’ treatment of Egyptian religion. [6 marks]_
  - `lesson_2_2`: `evidence gives`, `conflicting pictures` — _Using details from Passage A and your own knowledge, explain why ancient Greek and Egyptian evidence gives such conflicting pictures of Camb_
  - _...and 7 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 2 spec-alignment hits
  - Mock `lesson_1_1`: `c. 547–546 BC` — _Outline the main events of Cyrus’ conquest of Lydia (c. 547–546 BC). [6 marks]_
  - Mock `lesson_4_1`: `well prepared` — _Using Passage A and your own knowledge, explain how far Xerxes’ invasion of Greece was well prepared. [15 marks]_

### `ocr_alexander` (J198/01-D) — 60 lesson Qs | 12 mock bank Qs
- **Capitalised Off-Spec Terms (2):**
  - `lesson_3_2`: `Great` — _(a) What was the Greek name for the Persian court custom of bowing low or blowing a kiss to the Great King? [1] (b) Name the noblewoman from_
  - `lesson_3_3`: `River` — _(a) Which mythical hero did local legend claim had failed to capture the Aornus Rock before Alexander? [1] (b) Name the king whose war eleph_
- **Lowercase Off-Spec Noun Phrases (21 questions flagged):**
  - `lesson_1_1`: `greater influence` — _‘Olympias had a far greater influence than Philip II on shaping Alexander’s character and ambitions during his youth.’ How far do you agree _
  - `lesson_1_3`: `heroic ideals` — _What can we learn from Passage A about Alexander’s religious beliefs and heroic ideals? [5 marks]_
  - `lesson_1_3`: `sided uncritical`, `uncritical portrait` — _‘Arrian presents a completely one-sided, uncritical portrait of Alexander’s character and beliefs.’ How far do you agree with this view? You_
  - `lesson_2_1`: `mistakes mattered`, `own tactical`, `tactical brilliance` — _‘Persian mistakes mattered more than Alexander’s own tactical brilliance in winning the Battle of the Granicus.’ How far do you agree with t_
  - `lesson_2_2`: `enabled him` — _Explain how Alexander’s use of siege warfare and naval power enabled him to capture Tyre in 332 BC. [10 marks]_
  - `lesson_2_2`: `constructive statecraft`, `best explains` — _‘Siege terror, rather than constructive statecraft or military skill, best explains Alexander’s success between Issus and Egypt (333–331 BC)_
  - `lesson_2_3`: `tactical decisions` — _Explain how Alexander’s tactical decisions won both the Battle of Gaugamela (331 BC) and the Battle of the Persian Gates (330 BC). [10 marks_
  - `lesson_2_3`: `drunken loss` — _‘The burning of Persepolis in 330 BC was a drunken loss of self-control rather than a calculated political decision.’ How far do you agree w_
  - _...and 13 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 1 spec-alignment hits
  - Mock `lesson_3_3`: `reckless ambition`, `careful generalship` — _‘Alexander’s eastern campaigns showed reckless ambition rather than careful generalship.’ How far do you agree? In your _

### `ocr_foundations_of_rome` (J198/02-A) — 60 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (12 questions flagged):**
  - `lesson_1_1`: `geographical evidence`, `literary tradition` — _'Archaeological and geographical evidence tells us far more than the literary tradition about how Rome developed from its foundation to the _
  - `lesson_1_2`: `literary tradition`, `flawed despots`, `constructive builders` — _'In the Roman literary tradition, early kings such as Romulus and Tarquinius Superbus are presented purely as flawed despots rather than con_
  - `lesson_2_2`: `citizen voting` — _Outline how Servius Tullius' reforms reorganised both the Roman army and citizen voting. [6 marks]_
  - `lesson_2_3`: `building achievements` — _Using details from Passage A, evaluate how accurate you think Passage A’s account of Tarquinius Superbus' military record and building achie_
  - `lesson_2_3`: `tyrannical reputation` — _Using details from Passage A and your own knowledge, how far was Tarquinius Superbus a successful ruler for Rome despite his tyrannical repu_
  - `lesson_2_3`: `evidence makes` — _'Archaeological evidence makes our knowledge of the Etruscan kings (616–509 BC) far more reliable than our knowledge of the legendary kings _
  - `lesson_3_1`: `long term`, `term tyranny`, `immediate outrage`, `royal abuses` — _‘Tarquinius Superbus’ long-term tyranny was far more important than immediate outrage over royal abuses in causing the removal of Tarquinius_
  - `lesson_3_3`: `discoveries prove` — _‘Archaeological discoveries prove that Roman literary historians invented almost everything about early Rome.’ How far do you agree with thi_
  - _...and 4 more (see JSON for full list)_

### `ocr_cleopatra` (J198/02-C) — 60 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (7 questions flagged):**
  - `lesson_1_1`: `remarkable intelligence`, `mere seductress` — _‘The ancient sources present Cleopatra primarily as a woman of remarkable intelligence and courage rather than a mere seductress.’ How far d_
  - `lesson_2_2`: `territorial grants` — _Using details from Passage A, evaluate how accurate you think Plutarch’s presentation of these territorial grants is. [5 marks]_
  - `lesson_2_2`: `maintain secure` — _Explain why Cleopatra was able to maintain secure control over Egypt and her subjects after 47 BC. [10 marks]_
  - `lesson_2_3`: `strong hostility` — _Explain why Cleopatra’s visit to Rome between 46 and 44 BC provoked such strong hostility in Rome. [10 marks]_
  - `lesson_3_1`: `luxury loving` — _‘At Tarsus and in Alexandria in 41–40 BC, Cleopatra completely manipulated a weak and luxury-loving Mark Antony.’ How far do you agree with _
  - `lesson_3_2`: `driven entirely`, `personal passion` — _‘Antony’s relationship with Cleopatra between 41 and 35 BC was driven entirely by political and military necessity rather than personal pass_
  - `lesson_4_2`: `greatly exaggerate` — _‘The ancient sources greatly exaggerate both the scale of the fighting at Actium and Cleopatra’s cowardice during the battle.’ How far do yo_

## 6. Cambridge IGCSE History (`0470`/`0977`, 5 Units)

### `cie_20c_core` (0470/0977 Option B) — 36 lesson Qs | 12 mock bank Qs
- **Lowercase Off-Spec Noun Phrases (7 questions flagged):**
  - `lesson_5`: `ballot paper` — _Study Source C. How useful is this ballot paper to a historian studying Austrian support for the Anschluss in 1938? Explain using Source C a_
  - `lesson_7`: `increase sharply` — _Why did tension between the USA and USSR increase sharply between Yalta and Potsdam in 1945? [6 marks]_
  - `lesson_10`: `guerrilla tactics` — _Describe the guerrilla tactics used by the Vietcong during the Vietnam War. [4 marks]_
  - `lesson_10`: `strongly inside` — _Why did opposition to the Vietnam War grow so strongly inside the USA by 1970? [6 marks]_
  - `lesson_10`: `guerrilla tactics` — _‘Vietcong guerrilla tactics were the main reason the USA failed in Vietnam.’ How far do you agree with this statement? [10 marks]_
  - `lesson_12`: `personally responsible` — _‘Gorbachev was personally responsible for the collapse of Soviet control over Eastern Europe in late 1989.’ How far do you agree? [10 marks]_
  - `lesson_12`: `alone ended` — _Study Sources A to E. How far do these sources support the view that Soviet policy alone ended control over Eastern Europe in 1989? Use the _
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 3 spec-alignment hits
  - Mock `lesson_5`: `ballot paper` — _Study Source C. How useful is this ballot paper to a historian studying Austrian support for the Anschluss in 1938? Expl_
  - Mock `lesson_10`: `guerrilla tactics` — _‘Vietcong guerrilla tactics were the main reason the USA failed in Vietnam.’ How far do you agree with this statement? [_
  - Mock `lesson_12`: `alone ended` — _Study Sources A to E. How far do these sources support the view that Soviet policy alone ended control over Eastern Euro_

### `cie_germany` (0470/0977 Depth B) — 36 lesson Qs | 12 mock bank Qs
- **Capitalised Off-Spec Terms (6):**
  - `lesson_2`: `Belgian` — _Why did the French and Belgian occupation of the Ruhr lead to hyperinflation in 1923? [6 marks]_
  - `lesson_3`: `Discuss` — _Discuss the extent to which the Weimar Republic truly recovered between 1924 and 1929. [25 marks]_
  - `lesson_6`: `June` — _Describe the main events of the Night of the Long Knives in June 1934. [4 marks]_
  - `lesson_6`: `February, August` — _Write an account of how Hitler consolidated his dictatorship between February 1933 and August 1934. [15 marks]_
  - `lesson_7`: `Ordinary, Germans` — _‘Ordinary informers were more important than concentration camps in keeping Germans obedient.’ How far do you agree? [10 marks]_
  - `lesson_12`: `Discuss, Germans` — _Discuss the extent to which Total War destroyed Nazi support among ordinary Germans between 1942 and 1945. [25 marks]_
- **Lowercase Off-Spec Noun Phrases (7 questions flagged):**
  - `lesson_1`: `distrust right` — _Why did the Weimar Republic face widespread distrust right from its birth in 1918–19? [6 marks]_
  - `lesson_3`: `truly recovered` — _Discuss the extent to which the Weimar Republic truly recovered between 1924 and 1929. [25 marks]_
  - `lesson_4`: `short term` — _Why did the Munich Putsch of November 1923 fail in the short term? [6 marks]_
  - `lesson_4`: `complete disaster` — _‘The Munich Putsch was a complete disaster for the Nazi Party.’ How far do you agree? [10 marks]_
  - `lesson_10`: `strong emphasis`, `youth organisations` — _Why did the Nazi regime place such strong emphasis on youth organisations and schools? [6 marks]_
  - `lesson_10`: `education succeeded` — _‘The Hitler Youth and Nazi education succeeded completely in brainwashing German youth.’ How far do you agree? [10 marks]_
  - `lesson_11`: `official unemployment` — _Why did official unemployment fall so sharply in Germany between 1933 and 1939? [6 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 5 spec-alignment hits
  - Mock `lesson_3`: `truly recovered`, `Discuss` — _Discuss the extent to which the Weimar Republic truly recovered between 1924 and 1929. [25 marks]_
  - Mock `lesson_4`: `complete disaster` — _‘The Munich Putsch was a complete disaster for the Nazi Party.’ How far do you agree? [10 marks]_
  - Mock `lesson_7`: `Ordinary`, `Germans` — _‘Ordinary informers were more important than concentration camps in keeping Germans obedient.’ How far do you agree? [10_
  - Mock `lesson_10`: `education succeeded` — _‘The Hitler Youth and Nazi education succeeded completely in brainwashing German youth.’ How far do you agree? [10 marks_

### `cie_russia` (0470/0977 Depth C) — 36 lesson Qs | 12 mock bank Qs
- **Missing Paper Question Families:** `cie_p4_account_15`, `cie_p4_discuss_25`
- **Off-Spec Parenthetical Sub-Constraints (1):**
  - `lesson_5`: `(March 1918)` — _Describe the main terms of the Treaty of Brest-Litovsk (March 1918). [4 marks]_
- **Lowercase Off-Spec Noun Phrases (7 questions flagged):**
  - `lesson_3`: `influence damage` — _Why did Rasputin’s influence damage the Tsarist regime so badly during the First World War? [6 marks]_
  - `lesson_7`: `underestimated him` — _‘Stalin’s rivals lost the leadership struggle mainly because they underestimated him.’ How far do you agree? [10 marks]_
  - `lesson_9`: `regime controlled`, `controlled education` — _Describe how Stalin’s regime controlled education and youth in the 1930s. [4 marks]_
  - `lesson_10`: `force collectivisation` — _Why did Stalin force collectivisation on the Soviet countryside in 1929? [6 marks]_
  - `lesson_10`: `total disaster` — _‘Collectivisation was a total disaster for the Soviet Union.’ How far do you agree? [10 marks]_
  - `lesson_11`: `often produce`, `produce waste`, `poor quality`, `quality goods` — _Why did the Five-Year Plans often produce waste and poor-quality goods? [6 marks]_
  - `lesson_12`: `labour laws` — _Why did Stalin introduce strict internal passports and labour laws in the 1930s? [6 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 2 spec-alignment hits
  - Mock `lesson_7`: `underestimated him` — _‘Stalin’s rivals lost the leadership struggle mainly because they underestimated him.’ How far do you agree? [10 marks]_
  - Mock `lesson_10`: `total disaster` — _‘Collectivisation was a total disaster for the Soviet Union.’ How far do you agree? [10 marks]_

### `cie_usa` (0470/0977 Depth D) — 36 lesson Qs | 12 mock bank Qs
- **Missing Paper Question Families:** `cie_p4_account_15`, `cie_p4_discuss_25`
- **Lowercase Off-Spec Noun Phrases (7 questions flagged):**
  - `lesson_2`: `produce cars` — _Describe how Henry Ford used the moving assembly line to produce cars. [4 marks]_
  - `lesson_2`: `car industry` — _Why was the car industry so vital to the wider 1920s US boom? [6 marks]_
  - `lesson_3`: `traditional industries`, `industries miss` — _Why did traditional industries miss out on the 1920s boom? [6 marks]_
  - `lesson_4`: `experienced complete`, `complete freedom` — _‘Women in America experienced complete freedom during the 1920s.’ How far do you agree? [10 marks]_
  - `lesson_6`: `quotas restricted`, `restricted entry` — _Describe how the 1921–24 immigration quotas restricted entry to the USA. [4 marks]_
  - `lesson_9`: `presidential election` — _Why did President Hoover lose the 1932 presidential election by a landslide? [6 marks]_
  - `lesson_11`: `face fierce` — _Why did Roosevelt face fierce opposition to the New Deal during 1935–1937? [6 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 1 spec-alignment hits
  - Mock `lesson_4`: `experienced complete`, `complete freedom` — _‘Women in America experienced complete freedom during the 1920s.’ How far do you agree? [10 marks]_

### `cie_ww1` (0470/0977 Depth A) — 36 lesson Qs | 12 mock bank Qs
- **Missing Paper Question Families:** `cie_p4_account_15`, `cie_p4_discuss_25`
- **Lowercase Off-Spec Noun Phrases (11 questions flagged):**
  - `lesson_1`: `advance stall` — _Why did the German advance stall at the Battle of the Marne? [6 marks]_
  - `lesson_2`: `beat attack` — _Why did defence beat attack so consistently in the trenches? [6 marks]_
  - `lesson_2`: `weapons solved`, `trench stalemate` — _‘New weapons solved the problem of trench stalemate by 1917.’ How far do you agree? [10 marks]_
  - `lesson_3`: `heavy casualties` — _Why did British forces suffer such heavy casualties on the first day of the Somme in 1916? [6 marks]_
  - `lesson_3`: `nothing worthwhile` — _‘The Battle of the Somme achieved nothing worthwhile for Britain and France.’ How far do you agree? [10 marks]_
  - `lesson_5`: `fronts outside` — _‘Other fronts outside Western Europe played only a minor part in Allied victory.’ How far do you agree? [10 marks]_
  - `lesson_6`: `protected merchant`, `merchant shipping` — _Describe how the Allied convoy system protected merchant shipping. [4 marks]_
  - `lesson_7`: `introduce compulsory`, `compulsory conscription` — _Why did Britain introduce compulsory conscription in 1916? [6 marks]_
  - _...and 3 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 5 spec-alignment hits
  - Mock `lesson_2`: `weapons solved`, `trench stalemate` — _‘New weapons solved the problem of trench stalemate by 1917.’ How far do you agree? [10 marks]_
  - Mock `lesson_3`: `nothing worthwhile` — _‘The Battle of the Somme achieved nothing worthwhile for Britain and France.’ How far do you agree? [10 marks]_
  - Mock `lesson_5`: `fronts outside` — _‘Other fronts outside Western Europe played only a minor part in Allied victory.’ How far do you agree? [10 marks]_
  - Mock `lesson_7`: `permanently transformed` — _‘Women’s wartime work permanently transformed women’s lives in Britain by 1918.’ How far do you agree? [10 marks]_

## 7. Pearson Edexcel International GCSE (`4HI1`, 6 Units)

### `igcse_edexcel_germany` (4HI1/01 Opt 3) — 36 lesson Qs | 12 mock bank Qs
- **Capitalised Off-Spec Terms (17):**
  - `lesson_1`: `Extract` — _What impression does the author give about the birth of the Weimar Republic in 1918–19? You must use Extract A to explain your answer. [6 ma_
  - `lesson_2`: `Extract` — _What impression does the author give about the Treaty of Versailles in 1919? You must use Extract A to explain your answer. [6 marks]_
  - `lesson_3`: `Extract` — _What impression does the author give about Germany’s recovery during the Stresemann era (1924–29)? You must use Extract A to explain your an_
  - `lesson_4`: `November, Extract` — _What impression does the author give about the Munich Putsch of November 1923? You must use Extract A to explain your answer. [6 marks]_
  - `lesson_5`: `Extract` — _What impression does the author give about the impact of the Great Depression on German voters in 1930–32? You must use Extract A to explain_
  - `lesson_6`: `Extract` — _What impression does the author give about how the Nazis destroyed democracy after the Reichstag Fire in 1933? You must use Extract A to exp_
- **Off-Spec Parenthetical Sub-Constraints (2):**
  - `lesson_6`: `(June 1934)` — _Explain two effects of the Night of the Long Knives (June 1934) on Hitler’s power. [8 marks]_
  - `lesson_6`: `(March 1933)` — _‘The Enabling Act (March 1933) was the most important step in Hitler’s creation of a dictatorship by August 1934.’ How far do you agree? Exp_
- **Over-Narrowed Sub-Focus Stems (4):**
  - `lesson_6`: `effects of the Night of the Long Knives   on` — _Explain two effects of the Night of the Long Knives (June 1934) on Hitler’s power. [8 marks]_
  - `lesson_8`: `effects of the Nuremberg Laws   and Kristallnacht   on` — _Explain two effects of the Nuremberg Laws (1935) and Kristallnacht (1938) on Jewish people in Germany. [8 marks]_
  - `lesson_11`: `effects of opposition movements inside Germany during` — _Explain two effects of opposition movements inside Germany during the Second World War. [8 marks]_
  - `lesson_12`: `effects of Nazi occupation policies in` — _Explain two effects of Nazi occupation policies in Europe during the Second World War (1939–45). [8 marks]_
- **Lowercase Off-Spec Noun Phrases (4 questions flagged):**
  - `lesson_1`: `fatally flawed` — _‘The Weimar Constitution was fatally flawed from the start.’ How far do you agree? Explain your answer. [16 marks]_
  - `lesson_3`: `experienced genuine` — _‘Germany experienced genuine economic and cultural recovery between 1924 and 1929.’ How far do you agree? Explain your answer. [16 marks]_
  - `lesson_6`: `destroyed democracy` — _What impression does the author give about how the Nazis destroyed democracy after the Reichstag Fire in 1933? You must use Extract A to exp_
  - `lesson_12`: `front collapsed` — _‘Bombing was the main reason the German home front collapsed by May 1945.’ How far do you agree? Explain your answer. [16 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 6 spec-alignment hits
  - Mock `lesson_1`: `fatally flawed` — _‘The Weimar Constitution was fatally flawed from the start.’ How far do you agree? Explain your answer. [16 marks]_
  - Mock `lesson_3`: `experienced genuine` — _‘Germany experienced genuine economic and cultural recovery between 1924 and 1929.’ How far do you agree? Explain your a_
  - Mock `lesson_6`: `March 1933`, `March`, `August` — _‘The Enabling Act (March 1933) was the most important step in Hitler’s creation of a dictatorship by August 1934.’ How f_
  - Mock `lesson_8`: `Jewish` — _‘The Nuremberg Laws (1935) were the main turning point in Nazi persecution of Jewish people between 1933 and 1939.’ How _

### `igcse_edexcel_cold_war` (4HI1/01 Opt 6) — 36 lesson Qs | 12 mock bank Qs
- **Capitalised Off-Spec Terms (18):**
  - `lesson_1`: `Extract` — _What impression does the author give about the wartime alliance between the USA, Britain, and the Soviet Union in 1943? You must use Extract_
  - `lesson_2`: `July, Extract` — _What impression does the author give about relations at the Potsdam Conference in July 1945? You must use Extract A to explain your answer. _
  - `lesson_3`: `Extract` — _What impression does the author give about Soviet control of Eastern Europe between 1945 and 1948? You must use Extract A to explain your an_
  - `lesson_3`: `March` — _Explain two effects of the Iron Curtain speech (March 1946) on superpower relations. [8 marks]_
  - `lesson_4`: `Extract` — _What impression does the author give about the Marshall Plan announced by the USA in 1947? You must use Extract A to explain your answer. [6_
  - `lesson_4`: `March` — _Explain two effects of the Truman Doctrine (March 1947) on Cold War tensions. [8 marks]_
- **Off-Spec Parenthetical Sub-Constraints (6):**
  - `lesson_3`: `(March 1946)` — _Explain two effects of the Iron Curtain speech (March 1946) on superpower relations. [8 marks]_
  - `lesson_4`: `(March 1947)` — _Explain two effects of the Truman Doctrine (March 1947) on Cold War tensions. [8 marks]_
  - `lesson_8`: `(August 1961)` — _Explain two effects of the construction of the Berlin Wall (August 1961) on superpower relations. [8 marks]_
  - `lesson_9`: `(April 1961)` — _Explain two effects of the Bay of Pigs invasion (April 1961) on Cold War relations. [8 marks]_
  - `lesson_10`: `(August 1968)` — _Explain two effects of the Soviet invasion of Czechoslovakia (August 1968) on the Cold War. [8 marks]_
  - `lesson_12`: `(February 1972)` — _Explain two effects of Nixon’s visit to China (February 1972) on superpower relations. [8 marks]_
- **Over-Narrowed Sub-Focus Stems (4):**
  - `lesson_2`: `effects of the Yalta and Potsdam conferences on` — _Explain two effects of the Yalta and Potsdam conferences on Germany in 1945. [8 marks]_
  - `lesson_8`: `effects of the construction of the Berlin Wall   on` — _Explain two effects of the construction of the Berlin Wall (August 1961) on superpower relations. [8 marks]_
  - `lesson_9`: `effects of the Bay of Pigs invasion   on` — _Explain two effects of the Bay of Pigs invasion (April 1961) on Cold War relations. [8 marks]_
  - `lesson_10`: `effects of the Soviet invasion of Czechoslovakia   on` — _Explain two effects of the Soviet invasion of Czechoslovakia (August 1968) on the Cold War. [8 marks]_
- **Lowercase Off-Spec Noun Phrases (6 questions flagged):**
  - `lesson_2`: `atomic bomb` — _‘The atomic bomb was the main reason relations worsened between Yalta and Potsdam in 1945.’ How far do you agree? Explain your answer. [16 m_
  - `lesson_3`: `future invasion` — _‘Soviet satellite states were created mainly to protect the Soviet Union from future invasion.’ How far do you agree? Explain your answer. [_
  - `lesson_6`: `coexistence genuinely`, `genuinely reduced` — _‘Khrushchev’s policy of peaceful coexistence genuinely reduced Cold War tensions in the 1950s.’ How far do you agree? Explain your answer. [_
  - `lesson_9`: `missile deal`, `ended peacefully` — _‘The secret US missile deal was the main reason the Cuban Missile Crisis ended peacefully in 1962.’ How far do you agree? Explain your answe_
  - `lesson_11`: `reducing superpower` — _‘The Hotline (1963) was the most important step towards reducing superpower tension between 1963 and 1968.’ How far do you agree? Explain yo_
  - `lesson_12`: `summit signing` — _What impression does the author give about Détente and the 1972 summit signing of SALT 1? You must use Extract A to explain your answer. [6 _
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 5 spec-alignment hits
  - Mock `lesson_2`: `atomic bomb` — _‘The atomic bomb was the main reason relations worsened between Yalta and Potsdam in 1945.’ How far do you agree? Explai_
  - Mock `lesson_3`: `future invasion` — _‘Soviet satellite states were created mainly to protect the Soviet Union from future invasion.’ How far do you agree? Ex_
  - Mock `lesson_6`: `coexistence genuinely`, `genuinely reduced` — _‘Khrushchev’s policy of peaceful coexistence genuinely reduced Cold War tensions in the 1950s.’ How far do you agree? Ex_
  - Mock `lesson_9`: `missile deal`, `ended peacefully` — _‘The secret US missile deal was the main reason the Cuban Missile Crisis ended peacefully in 1962.’ How far do you agree_

### `igcse_edexcel_ussr` (4HI1/01 Opt 5) — 36 lesson Qs | 12 mock bank Qs
- **Capitalised Off-Spec Terms (12):**
  - `lesson_1`: `Extract` — _What impression does the author give about Trotsky during the leadership struggle after 1924? You must use Extract A to explain your answer._
  - `lesson_2`: `Extract` — _What impression does the author give about Stalin’s victory over rival leaders by 1929? You must use Extract A to explain your answer. [6 ma_
  - `lesson_3`: `Extract` — _What impression does the author give about the impact of collectivisation on Soviet peasants? You must use Extract A to explain your answer._
  - `lesson_4`: `Extract` — _What impression does the author give about workers during the Five-Year Plans? You must use Extract A to explain your answer. [6 marks]_
  - `lesson_5`: `Extract` — _What impression does the author give about the Great Purges and NKVD terror during the 1930s? You must use Extract A to explain your answer._
  - `lesson_6`: `Extract` — _What impression does the author give about the Cult of Stalin in Soviet propaganda? You must use Extract A to explain your answer. [6 marks]_
- **Over-Narrowed Sub-Focus Stems (4):**
  - `lesson_4`: `effects of Gosplan and the Five-Year Plans on` — _Explain two effects of Gosplan and the Five-Year Plans on Soviet industry, 1928–41. [8 marks]_
  - `lesson_6`: `effects of censorship and the Cult of Stalin on` — _Explain two effects of censorship and the Cult of Stalin on Soviet society. [8 marks]_
  - `lesson_10`: `effects of the German invasion of the Soviet Union in` — _Explain two effects of the German invasion of the Soviet Union in 1941. [8 marks]_
  - `lesson_11`: `effects of total war and the victory at Stalingrad  .` — _Explain two effects of total war and the victory at Stalingrad (1942–45). [8 marks]_
- **Lowercase Off-Spec Noun Phrases (5 questions flagged):**
  - `lesson_7`: `daily living` — _What impression does the author give about housing and daily living conditions in Soviet towns during the 1930s? You must use Extract A to e_
  - `lesson_8`: `youth organisations` — _What impression does the author give about education and youth organisations under Stalin? You must use Extract A to explain your answer. [6_
  - `lesson_9`: `genuine equality` — _‘Stalin’s policies brought genuine equality to women and ethnic minorities between 1924 and 1941.’ How far do you agree? Explain your answer_
  - `lesson_10`: `harsh winter` — _‘The harsh winter was the main reason the Soviet Union survived the German invasion of 1941.’ How far do you agree? Explain your answer. [16_
  - `lesson_12`: `renewed repression` — _Explain two effects of post-war reconstruction and renewed repression (1945–53). [8 marks]_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 2 spec-alignment hits
  - Mock `lesson_9`: `genuine equality` — _‘Stalin’s policies brought genuine equality to women and ethnic minorities between 1924 and 1941.’ How far do you agree?_
  - Mock `lesson_10`: `harsh winter` — _‘The harsh winter was the main reason the Soviet Union survived the German invasion of 1941.’ How far do you agree? Expl_

### `igcse_edexcel_usa` (4HI1/02 Opt A4) — 36 lesson Qs | 12 mock bank Qs
- **Capitalised Off-Spec Terms (13):**
  - `lesson_1`: `Extract` — _Extract C suggests that the consumer boom and credit created lasting prosperity for America in the 1920s. How far do you agree with this int_
  - `lesson_2`: `Extract` — _Extract C suggests that mass production and the car industry brought purely positive change to American workers and society. How far do you _
  - `lesson_3`: `Extract` — _Extract C suggests that flappers and cinema transformed women’s lives completely across the USA in the 1920s. How far do you agree with this_
  - `lesson_4`: `Extract` — _Extract C suggests that economic decline hit farmers more severely than social barriers hit Black Americans in the 1920s. How far do you agr_
  - `lesson_5`: `Extract` — _Extract C suggests that Prohibition failed completely and only made American society worse in the 1920s. How far do you agree with this inte_
  - `lesson_6`: `Extract` — _Extract C suggests that immigration quotas and the Ku Klux Klan were caused mainly by fear of communism (the Red Scare). How far do you agre_
- **Off-Spec Parenthetical Sub-Constraints (3):**
  - `lesson_10`: `(AAA, CCC, NRA, TVA)` — _Describe two features of the Hundred Days and alphabet agencies (AAA, CCC, NRA, TVA). [6 marks]_
  - `lesson_10`: `(AAA, CCC, NRA, TVA)` — _How far does Source B support the evidence of Source A about First New Deal alphabet agencies (AAA, CCC, NRA, TVA)? Explain your answer. [8 _
  - `lesson_10`: `(AAA, CCC, NRA, TVA)` — _Extract C suggests that the Hundred Days and First New Deal (AAA, CCC, NRA, TVA) achieved clear success across America. How far do you agree_
- **Lowercase Off-Spec Noun Phrases (7 questions flagged):**
  - `lesson_1`: `lasting prosperity` — _Extract C suggests that the consumer boom and credit created lasting prosperity for America in the 1920s. How far do you agree with this int_
  - `lesson_2`: `production inside` — _How far does Source B support the evidence of Source A about mass production inside the car industry? Explain your answer. [8 marks]_
  - `lesson_3`: `cinema transformed` — _Extract C suggests that flappers and cinema transformed women’s lives completely across the USA in the 1920s. How far do you agree with this_
  - `lesson_4`: `barriers hit` — _Extract C suggests that economic decline hit farmers more severely than social barriers hit Black Americans in the 1920s. How far do you agr_
  - `lesson_7`: `reckless share`, `share speculation`, `speculation alone` — _Extract C suggests that reckless share speculation alone caused the Wall Street Crash and Depression. How far do you agree with this interpr_
  - `lesson_10`: `alphabet agencies` — _Describe two features of the Hundred Days and alphabet agencies (AAA, CCC, NRA, TVA). [6 marks]_
  - `lesson_10`: `alphabet agencies` — _How far does Source B support the evidence of Source A about First New Deal alphabet agencies (AAA, CCC, NRA, TVA)? Explain your answer. [8 _
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 12 spec-alignment hits
  - Mock `lesson_1`: `lasting prosperity`, `Extract` — _Extract C suggests that the consumer boom and credit created lasting prosperity for America in the 1920s. How far do you_
  - Mock `lesson_2`: `Extract` — _Extract C suggests that mass production and the car industry brought purely positive change to American workers and soci_
  - Mock `lesson_3`: `cinema transformed`, `Extract` — _Extract C suggests that flappers and cinema transformed women’s lives completely across the USA in the 1920s. How far do_
  - Mock `lesson_4`: `barriers hit`, `Extract` — _Extract C suggests that economic decline hit farmers more severely than social barriers hit Black Americans in the 1920s_

### `igcse_edexcel_medicine` (4HI1/02 Opt B2) — 36 lesson Qs | 12 mock bank Qs
- **Over-Narrowed Sub-Focus Stems (4):**
  - `lesson_4`: `causes of the breakthroughs in` — _Explain two causes of the breakthroughs in bacteriology between 1860 and 1875. [8 marks]_
  - `lesson_9`: `causes of improvements in` — _Explain two causes of improvements in surgery during the First World War (1914–18). [8 marks]_
  - `lesson_11`: `causes of the mass production of penicillin during` — _Explain two causes of the mass production of penicillin during WWII. [8 marks]_
  - `lesson_12`: `causes of the founding of the NHS in` — _Explain two causes of the founding of the NHS in 1948. [8 marks]_
- **Lowercase Off-Spec Noun Phrases (9 questions flagged):**
  - `lesson_3`: `slow acceptance` — _Explain two causes of the slow acceptance of John Snow’s findings after 1854. [8 marks]_
  - `lesson_5`: `reducing surgical`, `surgical deaths` — _Explain two causes of Joseph Lister’s success reducing surgical deaths after 1865. [8 marks]_
  - `lesson_5`: `surgery safer` — _‘Joseph Lister’s carbolic acid was the most important factor making surgery safer between 1848 and 1905.’ How far do you agree? Explain your_
  - `lesson_6`: `infectious disease` — _Explain two ways treatments for infectious disease in 1848 were different from 1905. [6 marks]_
  - `lesson_6`: `biggest advance` — _‘Paul Ehrlich and magic bullets were the biggest advance in medicine between 1875 and 1905.’ How far do you agree? Explain your answer. [16 _
  - `lesson_7`: `urban health` — _‘The 1875 Public Health Act was the main reason urban health improved between 1858 and 1905.’ How far do you agree? Explain your answer. [16_
  - `lesson_9`: `surgical breakthrough` — _‘X-rays were the most important surgical breakthrough of the First World War (1914–18).’ How far do you agree? Explain your answer. [16 mark_
  - `lesson_10`: `advance surgery` — _‘The First World War did more to advance surgery than any peacetime decade between 1848 and 1914.’ How far do you agree? Explain your answer_
  - _...and 1 more (see JSON for full list)_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 6 spec-alignment hits
  - Mock `lesson_5`: `surgery safer` — _‘Joseph Lister’s carbolic acid was the most important factor making surgery safer between 1848 and 1905.’ How far do you_
  - Mock `lesson_6`: `biggest advance` — _‘Paul Ehrlich and magic bullets were the biggest advance in medicine between 1875 and 1905.’ How far do you agree? Expla_
  - Mock `lesson_7`: `urban health` — _‘The 1875 Public Health Act was the main reason urban health improved between 1858 and 1905.’ How far do you agree? Expl_
  - Mock `lesson_9`: `surgical breakthrough` — _‘X-rays were the most important surgical breakthrough of the First World War (1914–18).’ How far do you agree? Explain y_

### `igcse_edexcel_ww1` (4HI1/02 Opt A1) — 36 lesson Qs | 12 mock bank Qs
- **Capitalised Off-Spec Terms (17):**
  - `lesson_1`: `Extract` — _Extract C suggests that the alliance system alone made a major European war unavoidable by 1914. How far do you agree with this interpretati_
  - `lesson_2`: `Extract` — _Extract C suggests that the Anglo-German naval race was the main cause of tension between the great powers before 1914. How far do you agree_
  - `lesson_3`: `Extract` — _Extract C suggests that the Balkan crises (1908–13) caused far greater danger of European war than the Moroccan crises (1905–11). How far do_
  - `lesson_4`: `July` — _Describe two features of the assassination at Sarajevo and the July Crisis (1914). [6 marks]_
  - `lesson_4`: `July` — _How far does Source B support the evidence of Source A about the outbreak of war in July 1914? [8 marks]_
  - `lesson_4`: `Extract, August` — _Extract C suggests that Germany’s blank cheque was the main reason the Sarajevo assassination exploded into world war in August 1914. How fa_
- **Off-Spec Parenthetical Sub-Constraints (2):**
  - `lesson_3`: `(1905 and 1911)` — _Describe two features of the Moroccan crises (1905 and 1911). [6 marks]_
  - `lesson_10`: `(Russian withdrawal and US entry)` — _Describe two features of the 1917 turning points (Russian withdrawal and US entry). [6 marks]_
- **Lowercase Off-Spec Noun Phrases (6 questions flagged):**
  - `lesson_3`: `greater danger` — _Extract C suggests that the Balkan crises (1908–13) caused far greater danger of European war than the Moroccan crises (1905–11). How far do_
  - `lesson_4`: `blank cheque`, `assassination exploded` — _Extract C suggests that Germany’s blank cheque was the main reason the Sarajevo assassination exploded into world war in August 1914. How fa_
  - `lesson_6`: `daily trench` — _How far does Source B support the evidence of Source A about daily trench life? [8 marks]_
  - `lesson_6`: `trench weapons`, `weapons like`, `like machine`, `machine guns`, `poison gas` — _Extract C suggests that trench weapons like machine guns and poison gas were the main reason attacks failed before 1918. How far do you agre_
  - `lesson_7`: `careless incompetence` — _Extract C suggests that British leadership at the Somme and Passchendaele showed careless incompetence. How far do you agree with this inter_
  - `lesson_9`: `collapsing morale` — _Extract C suggests that collapsing morale on the German home front was the main reason Germany lost the war in 1918. How far do you agree wi_
- **Mock Bank Diagnostics:** 0 tariff/stem flags, 12 spec-alignment hits
  - Mock `lesson_1`: `Extract` — _Extract C suggests that the alliance system alone made a major European war unavoidable by 1914. How far do you agree wi_
  - Mock `lesson_2`: `Extract` — _Extract C suggests that the Anglo-German naval race was the main cause of tension between the great powers before 1914. _
  - Mock `lesson_3`: `greater danger`, `Extract` — _Extract C suggests that the Balkan crises (1908–13) caused far greater danger of European war than the Moroccan crises (_
  - Mock `lesson_4`: `blank cheque`, `assassination exploded`, `Extract`, `August` — _Extract C suggests that Germany’s blank cheque was the main reason the Sarajevo assassination exploded into world war in_
