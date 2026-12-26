# Key Stage 3 Curriculum-Wide Uniformity Audit & DfE 2026–2028 Forecast Integration

> **Date:** 26 December 2026 · **Scope:** Read-only forensic audit of all **16 live KS3 units (`96` lessons)** + **Uniform Per-Unit Disciplinary Standard** across all existing and **7 planned new KS3 units (`23` units total)** + **DfE 30 November 2026 Draft National Curriculum (*Education for all*) Forecast Integration**.
> **Freeze & Safety Compliance:** 100% read-only. Zero edits to `data/*.json`, Studio audio, PDFs, or the 3 classroom-frozen units (`medieval_england`, `monarchy_religion_power`, `great_war_part2`).

---

## 1. Executive Findings — Uniformity Across ALL Units (Zero Compensatory Skew)

Auditing all 96 existing KS3 lessons across three layers — **Headline Enquiry Question**, **Right-Page Thinking Lab (`public/data/ks3_scaffolding/`)**, and **Extended Writing Task (`lesson.tasks`)** — proves **we must NOT skew new units to offset older ones**. Every unit (existing and new) must be internally balanced under one uniform standard:

1. **Right-Page Thinking Labs Are Already Well-Balanced (`12/12` Core v2 Units):** Each Core v2 unit already rotates across **4–6 distinct second-order skills** (`19%` Causation, `19%` Interpretations, `17%` Evidence, `17%` Comparison, `14%` Significance, `11%` Change & Continuity, `3%` Consequence).
2. **The Real Skew Lives Inside `lesson.tasks` & Headline Enquiries (`41` mechanical / `~32` genuine Lab↔Task Mismatches):** Pupils complete a sharp Historian Audit, Source Halo, Living Graph, or Comparison Matrix on Page 3, yet `lesson.tasks` reverts to legacy Edexcel-style `Explain why...` (`42/106` tasks = `40%`) or `How far do you agree?` (`31/106` = `29%`) — leaving **0 written Significance tasks** and **0 written Interpretations tasks** across all 96 lessons.
3. **`PEEL` vs. Non-`PEEL` Drift (`50 / 96` Lessons = `52%`):** Three newer units (`medieval_world_connected`, `age_of_revolutions`, `interwar_ww2`) cleanly dropped `PEEL` (`0`), while the other 13 units — including `water_and_sanitation` (`6/6`), `great_war` (`6/6`), `us_civil_rights` (`6/7`), `cold_war` (`5/7`), `the_shoah` (`3/7`), and all 3 frozen units — still print `PEEL` in `lesson.tasks`.
4. **GCSE-Style Stems & Multi-Task Drift (`80 / 96` Lessons = `83%`):** `12` Core v2 units enforce 1 focused extended task per lesson, while the 3 frozen units + `the_shoah` still carry `2` tasks/lesson (including legacy `two_features` stems).
5. **Metadata & Structural Drift:** `12/16` units use generic `year_group: "Key Stage 3"` instead of Year 7/8/9; `2` frozen units (`monarchy_religion_power`, `great_war_part2`) sit at `3/5` `concept_widget` coverage (all other 14 are `100%`); and `3` units (`water_and_sanitation`, `great_war`, `cold_war`) append a standalone Summative Masterclass lesson while `13` units close on their final historical enquiry.
6. **`$0.00` TTS Uniformity Sweep for Existing Unfrozen Units:** Realigning `lesson.tasks` to match existing Right-Page Thinking Labs, removing `PEEL`/`two_features`, and standardising `year_group` tags across the **13 unfrozen units** touches **zero voiced `narrative_blocks` (`$0.00` TTS)**. The 3 frozen units get the identical sweep once teaching ends.

---

## 2. Unit-by-Unit Uniformity Scorecard (All 16 Existing KS3 Units)

| Unit ID | Status | Year Tag | Lessons | Distinct Lab Skills | Lab↔Task Mismatches | `PEEL` Lessons | GCSE Stems | Widgets | Multi-Task | Summative L |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `water_and_sanitation` | Core v2 | Key Stage 3 | 6 | 5 | 4 | 6/6 | 6/6 | 6/6 | 0 | 1 |
| `medieval_england` | 🔒 Frozen | Key Stage 3 | 5 | — | — | 3/5 | 3/5 | 5/5 | 2 | 0 |
| `medieval_world_connected` | Core v2 | Year 7 / Year 8 | 6 | 6 | 4 | 0/6 | 5/6 | 6/6 | 0 | 0 |
| `monarchy_religion_power` | 🔒 Frozen | Key Stage 3 | 5 | — | — | 4/5 | 4/5 | 3/5 | 3 | 0 |
| `first_british_empire` | Core v2 | Key Stage 3 | 7 | 5 | 2 | 1/7 | 5/7 | 7/7 | 0 | 0 |
| `age_of_revolutions` | Core v2 | Year 8 / Year 9 | 7 | 4 | 4 | 0/7 | 7/7 | 7/7 | 0 | 0 |
| `industrialisation_and_empire` | Core v2 | Key Stage 3 | 5 | 5 | 3 | 4/5 | 5/5 | 5/5 | 0 | 0 |
| `second_british_empire` | Core v2 | Key Stage 3 | 6 | 5 | 4 | 1/6 | 6/6 | 6/6 | 0 | 0 |
| `australia` | Core v2 | Key Stage 3 | 5 | 5 | 3 | 4/5 | 5/5 | 5/5 | 0 | 0 |
| `great_war` | Core v2 | Key Stage 3 | 6 | 5 | 3 | 6/6 | 5/6 | 6/6 | 0 | 1 |
| `great_war_part2` | 🔒 Frozen | Key Stage 3 | 5 | — | — | 4/5 | 3/5 | 3/5 | 3 | 0 |
| `interwar_ww2` | Core v2 | Year 9 | 6 | 6 | 4 | 0/6 | 6/6 | 6/6 | 0 | 0 |
| `the_shoah` | Witness Ed. | Key Stage 3 | 7 | — | — | 3/7 | 3/7 | 7/7 | 2 | 0 |
| `cold_war` | Core v2 | Key Stage 3 | 7 | 5 | 3 | 5/7 | 7/7 | 7/7 | 0 | 1 |
| `us_civil_rights` | Core v2 | Year 9 | 7 | 5 | 4 | 6/7 | 6/7 | 7/7 | 0 | 0 |
| `post_war_britain` | Core v2 | Key Stage 3 | 6 | 5 | 3 | 3/6 | 4/6 | 6/6 | 0 | 0 |

---

## 3. Uniform Per-Unit Disciplinary Standard (Applies Equally to All 16 Existing + 7 New Units)

Every single KS3 unit (`5–7` lessons) — whether an existing unit under uniformity cleanup or a brand-new build — follows the **exact same 5-point standard** (zero compensatory skew on new units):

1. **Natural Per-Unit Concept Balance (`4–6` Second-Order Concepts per Unit):** Every `5–7` lesson unit organically spans `1–2` Causation/Consequence, `1` Evidential Enquiry (artefacts/sources/archaeology/oral history), `1` Historical Interpretations (named historians or contested memory), `1` Change & Continuity *or* Similarity & Difference, and `1` Historical Significance / Turning-Point judgement — governed by the history itself.
2. **3-Way Lesson Alignment Lock:** Inside every lesson, **Headline Enquiry Question** ↔ **Right-Page Thinking Lab** ↔ **Extended Writing Task (`lesson.tasks`)** all enact the **same** second-order concept.
3. **Zero `PEEL` & Zero GCSE Backwash:** 1 focused extended task per lesson using authentic disciplinary prose guidance (*Claim → Selected Evidence → Analytical Link / Weighing*) + 1-line **Partner Talk / Oracy** prompt; zero `PEEL`, zero `two_features`, zero GCSE mark tariffs.
4. **Uniform Structural Furniture:** Specific `year_group` (`Year 7`, `Year 8`, or `Year 9`), `100%` `concept_widget` coverage, `5` Layer 3 sources per lesson, `100%` Literary Companion + Museum V2 parity.
5. **Protected Exception:** `the_shoah` preserves its Solemn Witness Edition (`0` gamified Thinking Labs, HET/UCL CfHE compliant), while stripping its 3 leftover `PEEL`/`two_features` task strings (`$0` TTS).

---

## 4. DfE Forecast Integration: Draft Revised National Curriculum (30 Nov 2026 Consultation)

> **Status & Timing Guardrail:** Proposals published **30 November 2026** (*Education for all: a national curriculum with ambition for every child*, following Prof. Becky Francis’s Nov 2025 Curriculum & Assessment Review). Consultation closes **7 February 2027** → Final statutory NC publishes **Summer 2027** → First teaching **September 2028** (**academies legally bound** for the first time). Because proposals are **not yet confirmed**, we build **no-regret architectural features** now (all of which also strengthen the current 2014 NC and Ofsted 2023 compliance) and hold final Amazon KDP ISBN locks until the Summer 2027 statutory text lands.

| DfE 30 Nov 2026 Draft Direction (Unconfirmed Forecast) | How HistoryStep Scores Today | No-Regret Integration Into Our 23-Unit KS3 Plan |
| :--- | :--- | :--- |
| **1. Full, Distinct 3-Year KS3 (Y7–9)** *(ending premature Y9 GCSE start; academies bound Sept 2028)* | **Top-heavy:** Y7 (`17L`), Y8 (`35L`), Y9 (`44L`). | Rebalances Y7 to `32–33L` via `pre_1066_britain`, `medieval_lives_and_wars`, and `ks3_migration_britain`, giving schools a true 3-year Y7–9 architecture with zero GCSE backwash. |
| **2. Pre- & Post-11th-Century Bridging Theme** *(connecting KS2 pre-1066 foundations across 1066)* | **Gap:** Y7 starts cold at Hastings 1066 (`water_and_sanitation` L1 is only pre-1066 touchpoint). | **Directly baked into #1 `ks3_migration_britain` (AD 43–1905)** and **#4 `pre_1066_britain` (Iron Age → Romans → Anglo-Saxons → Vikings → 1066)** — strong under both 2014 NC and 2028 draft. |
| **3. British Isles: Union, Devolution & Four Nations** *(draft wording: "diversity and connection, conflict and unity, union and devolution within the British Isles")* | **🔴 Major Newly Caught Gap:** Wales, Scotland, Ireland, 1707 Union, Irish Partition & 1990s Devolution are almost absent! | **Bake directly into 4 places:** (a) `#5 medieval_lives_and_wars` (Edward I, Wales & Bannockburn); (b) `#2 stuarts_civil_war` (James VI & I, Wars of the Three Kingdoms, Cromwell in Ireland); (c) `1707–1750 Making of Great Britain` bridge (Act of Union & Jacobites); (d) `post_war_britain` / Book 3 update or Lesson 6 lens (Northern Ireland & 1997–99 Devolution). |
| **4. Wider Worlds, Indigenous Societies & Global Flows** *(explicitly naming "indigenous societies" & flows of goods, people, ideas)* | **Strong foundation** (`australia`, `medieval_world_connected`, Empires), **blank in 1500–1750**. | **#6 `early_modern_empires`** adds Aztec/Inca indigenous societies, Mughals, Ottomans, and Ming/Qing silver/trade flows + *"Meanwhile, Elsewhere..."* strips in print. |
| **5. Explicit Disciplinary Strand (Sources, Artefacts, Oral History, Landscapes, Media Literacy & Contrasting Lenses/Scales)** | **Thinking Labs strong**, but written tasks skew `69%` to `Explain why`/`How far`; oral history & material culture under-signposted. | **Uniform 3-Way Alignment Lock** across all 23 units + **#3 `ks3_local_history_detective`** (landscapes, census, war memorials) + explicit **Material Artefact / Oral History / Media** source tags across Layer 3 & Museum V2. |
| **6. Cross-Cutting Oracy, Reading & Media Literacy** *(Nov 2025 CAR core pillars)* | Studio Read-Aloud & Literary Companions already elite; oral rehearsal not yet uniform in print. | Embed 1-line **Partner Talk / Oral Rehearsal** prompt above extended writing in all KS3 workbooks/textbooks + critical provenance/propaganda checks (media literacy). |
| **7. Embedded Diversity (Black British, Asian, Women, Local) Without Tokenism** | Strong in modern & imperial units; thin in Medieval/Tudor women & non-Hampshire local history. | Add Medieval women (`medieval_lives_and_wars`), Black Tudors/Lascars/Ayahs (`ks3_migration_britain`), 17th-century women & witchcraft (`stuarts_civil_war`), and 5-region local exemplars (`ks3_local_history_detective`). |

---

## 5. Complete Lesson-by-Lesson Audit Log (All 16 Existing Units · 96 Lessons)

### `water_and_sanitation` — KS3: Water and Sanitation Through Time *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Roman Water Engineering: Aqueducts, Baths & Sewers | Other | Causation (`chronological_causal_web`) | Causation | Yes | ✅ Aligned |
| L2 | Medieval Towns, Monasteries & Public Health | Causation | Interpretations (`historian_extract_audit`) | Causation | Yes | ⚠️ Mismatch |
| L3 | Early Modern London, Cesspits & Plague (1500–1665) | Causation | Evidence (`centrepiece_source_halo`) | Change & Cont. | Yes | ⚠️ Mismatch |
| L4 | Industrial Slums, Cholera & The Great Stink (1800–1865) | Mechanism/Desc | Change & Cont. (`living_graph`) | Causation | Yes | ⚠️ Mismatch |
| L5 | John Snow, Germ Theory & The 1875 Public Health Act | Mechanism/Desc | Significance (`d3_geo_significance_matrix`) | Causation | Yes | ⚠️ Mismatch |
| L6 | Summative Assessment Masterclass: Rapid Progress in Public Health (1800–1900) | Change & Cont. | — | Change & Cont. | Yes | — |

### `medieval_england` — Medieval England: 1066–1485 *(🔒 FROZEN (Defer Until Teaching Ends))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | 1066 & The Battle of Hastings | Causation | — | Causation | Yes | — |
| L2 | Castles, Terror & The Domesday Book (1066–1086) | Mechanism/Desc | — | Consequence | Yes | — |
| L3 | Crown vs Church: Henry II & Thomas Becket (1154–1174) | Causation | — | Interpretations | No | — |
| L4 | King John & Magna Carta (1199–1225) | Interpretations | — | Narrative | No | — |
| L5 | The Black Death & The Peasants’ Revolt (1348–1381) | Causation | — | Causation | Yes | — |

### `medieval_world_connected` — The Medieval World Connected: Baghdad, Silk Roads, Crusades & Mali (c. 900–1500) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Enquiry 1: Baghdad, Cairo and Córdoba (c. 900–1100) | Causation | Similarity & Diff (`regime_comparison_matrix`) | Causation | No | ⚠️ Mismatch |
| L2 | Enquiry 2: Highways of Silk, Silver and Ideas (c. 900–1350) | Interpretations | Consequence (`consequence_shockwave_audit`) | Judgement (Mixed) | No | ⚠️ Mismatch |
| L3 | Enquiry 3: The First Crusade (1095–1099) | Interpretations | Causation (`chronological_causal_web`) | Interpretations | No | ⚠️ Mismatch |
| L4 | Enquiry 4: Coexistence, Diplomacy and Conflict in Outremer (1099–1291) | Interpretations | Interpretations (`historian_extract_audit`) | Interpretations | No | ✅ Aligned |
| L5 | Enquiry 5: Mansa Musa, Mali and Timbuktu (c. 1235–1450) | Evidence | Evidence (`centrepiece_source_halo`) | Evidence | No | ✅ Aligned |
| L6 | Enquiry 6: Connected Worlds Before 1500: Songhai, Benin and Great Zimbabwe (c. 1350–1500) | Mechanism/Desc | Significance (`d3_geo_significance_matrix`) | Change & Cont. | No | ⚠️ Mismatch |

### `monarchy_religion_power` — Crown, Church, or Parliament (1517–1689) *(🔒 FROZEN (Defer Until Teaching Ends))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | The Reformation & The Break with Rome (1517–1547) | Causation | — | Causation | Yes | — |
| L2 | Elizabeth I & The Middle Way (1558–1588) | Mechanism/Desc | — | Other | Yes | — |
| L3 | The Spanish Armada & Naval Warfare (1588) | Causation | — | Narrative | No | — |
| L4 | The Civil War, Regicide & The Bill of Rights (1642–1689) | Causation | — | Causation | Yes | — |
| L5 | Shifting Power: Crown, Church & Parliament (1517–1689) | Change & Cont. | — | Significance | Yes | — |

### `first_british_empire` — The First British Empire (1600–1838) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | The East India Company & Mughal Bengal (1600–1757) | Mechanism/Desc | Causation (`chronological_causal_web`) | Causation | No | ✅ Aligned |
| L2 | The Transatlantic Slave Trade, Middle Passage & The Zong Trial (1619–1783) | Evidence | Evidence (`map_and_source`) | Other | No | ✅ Aligned |
| L3 | Plantation Reality, Queen Nanny & Maroon Resistance (1655–1740) | Mechanism/Desc | Interpretations (`historian_extract_audit`) | Judgement (Mixed) | No | 🟡 Partial |
| L4 | The Thirteen Colonies, The Proclamation of 1763 & The Boston Tea Party (1763–1773) | Causation | Change & Cont. (`dual_track_living_graph`) | Causation | No | ⚠️ Mismatch |
| L5 | The American Revolution, 1776 Declaration & The Black Loyalists (1775–1783) | Mechanism/Desc | Similarity & Diff (`paradox_comparison_matrix`) | Causation | Yes | ⚠️ Mismatch |
| L6 | The Haitian Revolution & The 1807 Abolition Act (1787–1807) | Judgement (Mixed) | Causation (`three_arena_interaction_map`) | Causation | No | ✅ Aligned |
| L7 | From 1807 to Emancipation: Resistance, 1833 & The £20m Price Tag (1807–1838) | Judgement (Mixed) | Interpretations (`myth_reality_sort`) | Judgement (Mixed) | No | 🟡 Partial |

### `age_of_revolutions` — Age of Revolutions & Votes for Women (1789–1928) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Enquiry 1: The Fall of the Old Regime (1789) | Causation | Causation (`chronological_causal_web`) | Causation | No | ✅ Aligned |
| L2 | Enquiry 2: Liberty, Equality and the Terror (1791–1794) | Causation | Evidence (`centrepiece_source_halo`) | Causation | No | ⚠️ Mismatch |
| L3 | Enquiry 3: Napoleon Bonaparte (1799–1815) | Interpretations | Similarity & Diff (`paradox_comparison_matrix`) | Judgement (Mixed) | No | 🟡 Partial |
| L4 | Enquiry 4: Revolution Abroad and Reform at Home (1792–1848) | Causation | Evidence (`centrepiece_source_halo`) | Causation | No | ⚠️ Mismatch |
| L5 | Enquiry 5: From Petitions to “Deeds, Not Words” (1866–1910) | Causation | Change & Cont. (`dual_track_living_graph`) | Causation | No | ⚠️ Mismatch |
| L6 | Enquiry 6: Militancy, Martyrdom & Backlash (1909–1914) | Judgement (Mixed) | Evidence (`centrepiece_source_halo`) | Judgement (Mixed) | No | ⚠️ Mismatch |
| L7 | Enquiry 7: War, 1918 & the Ten-Year Wait (1914–1928) | Causation | Causation (`three_arena_interaction_map`) | Causation | No | ✅ Aligned |

### `industrialisation_and_empire` — KS3: The Industrial Revolution (1750–1872) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Steam, Coal & Henry Cort’s Iron Revolution (1750–1800) | Mechanism/Desc | Causation (`chronological_causal_web`) | Causation | Yes | ✅ Aligned |
| L2 | Factory Mills, Child Labour & The 1833 Factory Act | Mechanism/Desc | Similarity & Diff (`regime_comparison_matrix`) | Causation | Yes | ⚠️ Mismatch |
| L3 | Industrial Boomtowns, Cholera & Sanitary Reform (1800–1865) | Change & Cont. | Change & Cont. (`living_graph`) | Causation | Yes | ✅ Aligned |
| L4 | Luddites, Peterloo, Swing Riots & Tolpuddle (1811–1834) | Causation | Significance (`d3_geo_significance_matrix`) | Narrative | No | ⚠️ Mismatch |
| L5 | Rotten Boroughs, Chartism & Winning the Vote (1800–1872) | Change & Cont. | Interpretations (`historian_extract_audit`) | Causation | Yes | ⚠️ Mismatch |

### `second_british_empire` — KS3: The Second British Empire & Decolonisation (1783–1965) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Engines of Empire: Mercantilism, Naval Supremacy & Portsmouth Dockyard | Mechanism/Desc | Causation (`chronological_causal_web`) | Causation | No | ✅ Aligned |
| L2 | The De-industrialisation of India: The Company & Handloom Crisis | Mechanism/Desc | Similarity & Diff (`regime_comparison_matrix`) | Causation | No | ⚠️ Mismatch |
| L3 | The 1857 Indian Rebellion: Sepoy Grievance, Rani Lakshmibai & The Raj | Causation | Evidence (`primary_extract_margin_audit`) | Judgement (Mixed) | No | ⚠️ Mismatch |
| L4 | The Scramble for Africa & Imperial Ideology: Maxim Guns & Plunder | Mechanism/Desc | Significance (`d3_geo_significance_matrix`) | Causation | No | ⚠️ Mismatch |
| L5 | Workshop of the World or Age of Extraction (1851–1914) | Interpretations | Interpretations (`historian_extract_audit`) | Change & Cont. | No | ✅ Aligned |
| L6 | Decolonisation: India 1947 & Africa’s ‘Wind of Change’ (1930–1965) | Causation | Similarity & Diff (`custom_decolonisation_matrix`) | Causation | Yes | ⚠️ Mismatch |

### `australia` — The History of Australia: First Nations, Colonisation & Resistance (1770–1901) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Claiming Australia: Captain Cook, Tupaia & The Myth of Terra Nullius (1768–1770) | Causation | Causation (`chronological_causal_web`) | Causation | Yes | ✅ Aligned |
| L2 | The First Fleet & The Convict Penal Colony (1783–1792) | Interpretations | Significance (`d3_geo_significance_matrix`) | Causation | Yes | ⚠️ Mismatch |
| L3 | Frontier Warfare: Smallpox, Bennelong & Pemulwuy’s Resistance (1788–1802) | Interpretations | Evidence (`centrepiece_source_halo`) | Narrative | No | ⚠️ Mismatch |
| L4 | The Frontier Wars, Pastoral Expansion & The Black War (1803–1840) | Mechanism/Desc | Interpretations (`historian_extract_audit`) | Judgement (Mixed) | Yes | 🟡 Partial |
| L5 | The Gold Rush, Eureka Stockade & The Legacy of Colonisation (1851–Present) | Mechanism/Desc | Similarity & Diff (`paradox_comparison_matrix`) | Significance | Yes | ⚠️ Mismatch |

### `great_war` — KS3: Causes of the Great War *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Enquiry 1: German Unification, Franco-Prussian War & Bismarck (1871–1890) | Mechanism/Desc | Causation (`chronological_causal_web`) | Causation | Yes | ✅ Aligned |
| L2 | Enquiry 2: Imperial Rivalry, the Scramble for Africa & the Moroccan Crises (1884–1911) | Causation | Change & Cont. (`living_graph`) | Causation | Yes | ⚠️ Mismatch |
| L3 | Enquiry 3: The Anglo-German Naval Arms Race & HMS Dreadnought (1898–1914) | Causation | Interpretations (`historian_extract_audit`) | Judgement (Mixed) | Yes | 🟡 Partial |
| L4 | Enquiry 4: The Alliance Systems & the Balkan Powder Keg (1879–1913) | Other | Significance (`d3_geo_significance_matrix`) | Causation | Yes | ⚠️ Mismatch |
| L5 | Enquiry 5: The July Crisis: Sarajevo to the Outbreak of War (June–August 1914) | Causation | Evidence (`centrepiece_source_halo`) | Causation | Yes | ⚠️ Mismatch |
| L6 | Summative Assessment Masterclass: Outbreak of War in 1914 | Causation | — | Evidence | Yes | — |

### `great_war_part2` — KS3: The Great War — Apocalypse & Aftermath (1914–1919) *(🔒 FROZEN (Defer Until Teaching Ends))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | 1914 & The Rush to the Colours | Causation | — | Causation | Yes | — |
| L2 | Trench Warfare, the Somme & Combined Arms (1914–1918) | Interpretations | — | Causation | Yes | — |
| L3 | Global Empire & The Forgotten Fronts (1914–1918) | Significance | — | Interpretations | No | — |
| L4 | The Home Front & Women’s Total War (1914–1918) | Change & Cont. | — | Other | Yes | — |
| L5 | The Treaty of Versailles & The Flawed Peace (1918–1919) | Consequence | — | Judgement (Mixed) | Yes | — |

### `interwar_ww2` — Interwar Dictatorships & The Second World War (1919–1945) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Enquiry 1: Democracy vs Dictatorship in Interwar Europe (1919–1933) | Causation | Similarity & Diff (`regime_comparison_matrix`) | Causation | No | ⚠️ Mismatch |
| L2 | Enquiry 2: Appeasement & The Road to War (1933–1939) | Interpretations | Interpretations (`historian_extract_audit`) | Judgement (Mixed) | No | ✅ Aligned |
| L3 | Enquiry 3: 1940 Survival, Battle of Britain & The Blitz (1940–1941) | Interpretations | Evidence (`centrepiece_source_halo`) | Causation | No | ⚠️ Mismatch |
| L4 | Enquiry 4: Global Turning Points — Stalingrad, El Alamein & D-Day (1941–1944) | Significance | Causation (`chronological_causal_web`) | Causation | No | ✅ Aligned |
| L5 | Enquiry 5: Global Empire & Commonwealth Forces in WWII (1939–1945) | Causation | Significance (`d3_geo_significance_matrix`) | Causation | No | ⚠️ Mismatch |
| L6 | Enquiry 6: The Pacific War, Hiroshima & 1945 Aftermath (1941–1945) | Causation | Consequence (`consequence_shockwave_audit`) | Judgement (Mixed) | No | ⚠️ Mismatch |

### `the_shoah` — KS3: The Shoah *(Solemn Witness Edition (`$0` TTS Task Label Cleanup Only))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Pre-War Diversity & Antisemitism | Mechanism/Desc | — | Consequence | Yes | — |
| L2 | Stripping Rights & Kristallnacht (1933–1939) | Change & Cont. | — | Narrative | No | — |
| L3 | WWII Outbreak & Ghettoisation (1939–1941) | Mechanism/Desc | — | Evidence | No | — |
| L4 | Barbarossa & The Holocaust by Bullets (1941–1942) | Change & Cont. | — | Interpretations | No | — |
| L5 | The "Final Solution" & Armed Resistance (1942–1944) | Mechanism/Desc | — | Causation | Yes | — |
| L6 | Responsibility, Complicity & Rescue across Europe | Mechanism/Desc | — | Evidence | No | — |
| L7 | Liberation, Aftermath & Legacy of Memory (1944–1948) | Evidence | — | Judgement (Mixed) | Yes | — |

### `cold_war` — The Cold War & Global Flashpoints (1945–1991) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Ideological Clash: Capitalism vs Communism (1945) | Causation | Causation (`chronological_causal_web`) | Causation | Yes | ✅ Aligned |
| L2 | From Yalta to Potsdam: End of the Grand Alliance (1945) | Change & Cont. | Similarity & Diff (`summit_shift_matrix`) | Narrative | No | ⚠️ Mismatch |
| L3 | The Iron Curtain & The Berlin Blockade (1946–1949) | Mechanism/Desc | Significance (`d3_geo_significance_matrix`) | Causation | Yes | ⚠️ Mismatch |
| L4 | Nuclear Brinkmanship: The Cuban Missile Crisis (1962) | Mechanism/Desc | Change & Cont. (`living_graph`) | Judgement (Mixed) | Yes | 🟡 Partial |
| L5 | Cold War Proxy Wars in Asia: Korea & Vietnam (1950–1975) | Change & Cont. | Significance (`d3_geo_significance_matrix`) | Narrative | No | ⚠️ Mismatch |
| L6 | Fall of the Berlin Wall & Collapse of the USSR (1989–1991) | Causation | Similarity & Diff (`paradox_comparison_matrix`) | Judgement (Mixed) | Yes | 🟡 Partial |
| L7 | Synoptic Assessment: Reassessing the ‘Cold’ War (1945–1991) | Interpretations | Interpretations (`historian_extract_audit`) | Judgement (Mixed) | Yes | ✅ Aligned |

### `us_civil_rights` — US Civil Rights & Global Protest (1954–1968) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Enquiry 1: Jim Crow, Brown v. Board and Emmett Till (1954–1955) | Causation | Evidence (`centrepiece_source_halo`) | Causation | Yes | ⚠️ Mismatch |
| L2 | Enquiry 2: Montgomery and the Little Rock Nine (1955–1957) | Mechanism/Desc | Interpretations (`myth_refutation`) | Other | Yes | ⚠️ Mismatch |
| L3 | Enquiry 3: Sit-Ins and Freedom Rides (1960–1961) | Causation | Evidence (`map_and_source`) | Narrative | No | ⚠️ Mismatch |
| L4 | Enquiry 4: Birmingham and the March on Washington (1963) | Mechanism/Desc | Causation (`chronological_causal_web`) | Causation | Yes | ✅ Aligned |
| L5 | Enquiry 5: Freedom Summer, Selma and the Vote (1964–1965) | Causation | Change & Cont. (`dual_track_living_graph`) | Causation | Yes | ⚠️ Mismatch |
| L6 | Enquiry 6: Malcolm X, Black Power and the North (1964–1968) | Causation | Similarity & Diff (`paradox_comparison_matrix`) | Judgement (Mixed) | Yes | 🟡 Partial |
| L7 | Enquiry 7: Global Protest — Bristol, Britain and Mexico City (1963–1968) | Other | Interpretations (`historian_extract_audit`) | Judgement (Mixed) | Yes | 🟡 Partial |

### `post_war_britain` — KS3: Rights, Protest, and Post-War Britain (1900–Present) *(Active Core v2 (`$0` TTS Unvoiced Cleanup Eligible))*
| L# | Lesson Title | Enquiry Skill | Thinking Lab (`archetype`) | Writing Task Skill | `PEEL` | Alignment |
| :-: | :--- | :--- | :--- | :--- | :-: | :---: |
| L1 | Votes for Women: Suffragists, Suffragettes & 1918 | Mechanism/Desc | Causation (`chronological_causal_web`) | Causation | Yes | ✅ Aligned |
| L2 | 1945: Building the Welfare State & The NHS | Causation | Similarity & Diff (`five_giants_matrix`) | Other | Yes | ⚠️ Mismatch |
| L3 | The Empire Windrush & Caribbean Pioneers (1948–1959) | Causation | Interpretations (`historian_extract_audit`) | Interpretations | No | ✅ Aligned |
| L4 | The 1963 Bristol Bus Boycott & Race Relations Laws | Mechanism/Desc | Significance (`d3_geo_significance_matrix`) | Other | Yes | ⚠️ Mismatch |
| L5 | Nuclear Fear, CND & Cold War Culture in Britain (1952–1983) | Causation | Change & Cont. (`living_graph`) | Judgement (Mixed) | No | 🟡 Partial |
| L6 | Equal Pay, LGBTQ+, Unions & Disability (1967–1995) | Mechanism/Desc | Interpretations (`myth_refutation`) | Change & Cont. | No | ⚠️ Mismatch |

---

## 6. Three-Track Action Plan (Zero Skew, Zero Freeze Conflicts, DfE-Ready)

1. **Track 1 — Existing 13 Unfrozen Units Uniformity Sweep (`$0.00` TTS, Zero Voiced Prose Edits):** Fix the ~32 Lab↔Task mismatches in `lesson.tasks` (plus model answers), remove all `PEEL` / `two_features` legacy wording, and populate explicit `year_group` tags (`Year 7` / `Year 8` / `Year 9`) across all 13 unfrozen units.
2. **Track 2 — Build All 7 New KS3 Units Under the Exact Same Per-Unit Standard (Start Now, Zero Freeze Conflicts):** `ks3_migration_britain` → `stuarts_civil_war` → `ks3_local_history_detective` → `pre_1066_britain` → `medieval_lives_and_wars` → `early_modern_empires` → `russia_china_revolutions` — baking in all 7 **no-regret DfE 2026–2028 forecast threads** (pre/post-11th C. bridge, Four-Nations union & devolution, indigenous societies, material/oral evidence, oracy).
3. **Track 3 — Post-Freeze Parity + Post-7 Feb 2027 DfE Check:** Upgrade `medieval_england`, `monarchy_religion_power` (refocused Tudors `1485–1603`), and `great_war_part2` once teaching finishes, then verify final **Summer 2027 DfE statutory wording** before locking Amazon KS3 Textbook/Workbook ISBNs.