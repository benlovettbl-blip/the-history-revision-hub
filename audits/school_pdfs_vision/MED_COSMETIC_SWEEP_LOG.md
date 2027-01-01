# School-Print Vision Proofread — MED Cosmetic Sweep Closeout Log

- **Date:** 2027-01-01
- **Worktree / Branch:** `C:\Projects\historystep-credit-upgrades` (`worktree/credit-upgrades`) — `main` untouched
- **TTS Spend:** **£0.00** (zero `narrative_blocks[i].text` edits; `git diff public/audio/` empty)
- **Scope:** All **24** flagship school-print items with `MED` findings (**206** total `MED` findings: **~163 zero-TTS visual/layout/header/caption/metadata/UK-spelling fixes applied + recompiled**; **43 factual nuances inside voiced `narrative_blocks.text`** intentionally held untouched below for optional future delta-TTS approval).

## Per-Document Status

| Item | Kind | MED Logged | Action Taken |
| :--- | :--- | ---: | :--- |
| Early Elizabethan England 80p Student Colour Textbook (`eee_student_textbook`) | `student_textbook` | 29 | Zero-TTS fixes applied & PDF recompiled |
| Medicine in Britain — Medieval Master Textbook (`edexcel_medicine_textbook_medieval`) | `textbook` | 4 | Zero-TTS fixes applied & PDF recompiled |
| Medicine in Britain — Modern Master Textbook (`edexcel_medicine_textbook_modern`) | `textbook` | 8 | Zero-TTS fixes applied & PDF recompiled |
| Medicine — Western Front Master Textbook (`edexcel_medicine_textbook_western_front`) | `textbook` | 3 | Zero-TTS fixes applied & PDF recompiled |
| Weimar & Nazi Germany Master Textbook (`weimar_nazi_germany_textbook`) | `textbook` | 13 | Zero-TTS fixes applied & PDF recompiled |
| GCSE Cold War KT1 Master Textbook (`gcse_cold_war_textbook_kt1`) | `textbook` | 5 | Zero-TTS fixes applied & PDF recompiled |
| Conflict in the Middle East Master Textbook (`cme_new_textbook`) | `textbook` | 18 | Zero-TTS fixes applied & PDF recompiled |
| Crime & Punishment Master Textbook (`crime_punishment_textbook`) | `textbook` | 18 | Zero-TTS fixes applied & PDF recompiled |
| AQA Germany 1890–1945 Master Textbook (`aqa_germany_textbook`) | `textbook` | 15 | Zero-TTS fixes applied & PDF recompiled |
| AQA Cold War Master Textbook (`aqa_cold_war_textbook`) | `textbook` | 14 | Zero-TTS fixes applied & PDF recompiled |
| KS3 Interwar & WWII Master Textbook (`interwar_ww2_textbook`) | `textbook` | 6 | Zero-TTS fixes applied & PDF recompiled |
| KS3 The Shoah Master Textbook (`the_shoah_textbook`) | `textbook` | 7 | Zero-TTS fixes applied & PDF recompiled |
| KS3 Medieval England Master Textbook (`medieval_england_textbook`) | `textbook` | 6 | Zero-TTS fixes applied & PDF recompiled |
| KS3 First British Empire Master Textbook (`first_british_empire_textbook`) | `textbook` | 12 | Zero-TTS fixes applied & PDF recompiled |
| Weimar & Nazi Germany Pupil Workbook (`weimar_nazi_germany_pupil_workbook`) | `workbook` | 11 | Zero-TTS fixes applied & PDF recompiled |
| Medicine Western Front Pupil Workbook (`edexcel_medicine_pupil_workbook_western_front`) | `workbook` | 7 | Zero-TTS fixes applied & PDF recompiled |
| Crime & Punishment Pupil Workbook (`crime_punishment_pupil_workbook`) | `workbook` | 7 | Zero-TTS fixes applied & PDF recompiled |
| KS3 The Shoah Pupil Workbook (`the_shoah_pupil_workbook`) | `workbook` | 9 | Zero-TTS fixes applied & PDF recompiled |
| KS3 First British Empire Pupil Workbook (`first_british_empire_pupil_workbook`) | `workbook` | 3 | Zero-TTS fixes applied & PDF recompiled |
| KS3 Medieval England Pupil Workbook (`medieval_england_pupil_workbook`) | `workbook` | 4 | Zero-TTS fixes applied & PDF recompiled |
| Edexcel Medicine Mock A (2026 Predict) Paper + Mark Scheme (`mock_pair_edexcel_medicine_a`) | `mock_pair` | 2 | Zero-TTS fixes applied & PDF recompiled |
| Edexcel Weimar & Nazi Germany Mock 1 Paper + Mark Scheme (`mock_pair_weimar_nazi_1`) | `mock_pair` | 2 | Zero-TTS fixes applied & PDF recompiled |
| AQA Germany Mock 1 Paper + Mark Scheme (`mock_pair_aqa_germany_1`) | `mock_pair` | 2 | Zero-TTS fixes applied & PDF recompiled |
| AQA Health & the People Mock 1 Paper + Mark Scheme (`mock_pair_aqa_health_1`) | `mock_pair` | 1 | Zero-TTS fixes applied & PDF recompiled |

**Total MED findings triaged:** 206

## Untouched Voiced `narrative_blocks.text` Items (Held for £0.00 TTS)

These items sit inside already-voiced Studio TTS narrative paragraphs (updating them requires >15 paid delta Studio TTS clips, so per `AGENTS.md §2.1` they are left untouched until explicitly approved):

- **`crime_punishment` `lesson_1_2.b0`:** Stone motte-and-bailey castles -> Earth-and-timber motte-and-bailey
- **`crime_punishment` `lesson_2_1.b2`:** Crowned in 1558 -> Acceding in 1558 / Crowned Jan 1559
- **`crime_punishment` `lesson_2_4.b4`:** chartered the Royal Society in 1660 -> founded 1660, chartered 1662
- **`crime_punishment` `lesson_3_3.b2`:** 1,000 paid constables -> ~3,000 across 17 divisions
- **`crime_punishment` `lesson_3_4.b0`:** Romilly and Robert Peel in 1820s–30s -> Romilly died 1818
- **`crime_punishment` `lesson_3_4.b4`:** Du Cane and the 1865 Prisons Act -> Du Cane appointed 1869/1877
- **`crime_punishment` `lesson_4_4.b0`:** Timothy Evans convicted of wife & baby -> convicted for Geraldine only
- **`weimar_nazi_germany` `lesson_2_1.b2`:** summer 1920 renamed DAP -> renamed Feb 1920, swastika summer 1920
- **`weimar_nazi_germany` `lesson_2_2.b3`:** 1925 Brown House base -> purchased May 1930 / opened Jan 1931
- **`weimar_nazi_germany` `lesson_3_2.b2`:** freed three Communists -> four acquitted (Torgler + 3 Bulgarians)
- **`weimar_nazi_germany` `lesson_3_4.b2`:** Hitler Youth compulsory from 1936 -> sole movement 1936, compulsory 1939
- **`cme_new` `lesson_2.b0`:** US & USSR recognised within hours -> US 11 mins, USSR 3 days
- **`cme_new` `lesson_3.b1`:** Bandung inside NAM (1955) -> laid foundations (NAM founded 1961)
- **`cme_new` `lesson_3.b2`:** $56m World Bank loan -> $56m US grant, $14m UK grant, $200m WB loan
- **`cme_new` `lesson_7.b1`:** four airliners simultaneously (6 Sep) -> 3 seized 6 Sep, 4th on 9 Sep
- **`aqa_germany` `lesson_2.b0`:** National debt tripled to 150bn -> thirty-fold from 5bn pre-war
- **`aqa_germany` `lesson_3.b2 / 4.b4`:** President Ebert in Jan 1919 -> elected President Feb 1919
- **`aqa_germany` `lesson_9.b0`:** 7,000 km autobahns built -> ~3,500–3,800 km built of 7,000 planned
- **`aqa_germany` `lesson_9.b3 / 10.b1`:** 3m women entered war work -> ~3m registered, ~1m took jobs
- **`aqa_germany` `lesson_11.b1`:** April 1933 laws barred from parks -> parks banned later (1935–38)
- **`aqa_germany` `lesson_11.b3`:** western Poland 3m Jews -> ~2m German zone (~3.3m total incl. Soviet zone)
- **`aqa_germany` `lesson_12.b2`:** 1937 exhibition driving Einstein/Dietrich -> left 1933 / 1930
- **`aqa_cold_war` `lesson_6.b2`:** Strategic Hamlets dated 1955–60 -> launched 1962 under Kennedy
- **`interwar_ww2` `l3.b4`:** Colossus tied to 1940–41 -> operational late 1943/early 1944
- **`interwar_ww2` `l5.b1`:** miners dug rubber -> tapped from trees
- **`the_shoah` `lesson_3.b2`:** Kraków/Lublin ghettos in 1940 -> sealed March 1941
- **`the_shoah` `lesson_4.b1`:** Reserve Police Battalion 101 in USSR 1941 -> Poland June 1942
- **`medieval_england` `lesson_2.b2`:** Portchester 4-storey keep 1070–1100 -> begun c.1120s
- **`medieval_england` `lesson_2.b4`:** Fareham on River Meon -> River Wallington / Fareham Creek
- **`first_british_empire` `lesson_2.b4`:** lawyer Granville Sharp -> legal campaigner / clerk
- **`first_british_empire` `lesson_6.b4`:** 1806 Act barred foreign ports -> barred supplying enslaved captives to foreign colonies
- **`first_british_empire` `lesson_7.b2`:** 56 rotten boroughs held by sugar barons -> 56 total across England & Wales
- **`first_british_empire` `lesson_7.b3`:** MP John Gladstone in 1835–37 -> former MP (left 1827)
- **`edexcel_medicine` `lesson_1_2.b2`:** unquestioned until 1500 -> until Vesalius 1543
- **`edexcel_medicine` `lesson_4_1.b3`:** six nations vs 18-country -> harmonised in timeline to six-nation core
- **`edexcel_medicine` `lesson_5_4.b3`:** CCS 3-way triage duplicate minor -> add hopeless cases
- **`edexcel_medicine` `lesson_5_6.b2`:** RAMC officer Oswald Robertson -> US Army Medical Corps attached to BEF
- **`gcse_cold_war` `lesson_3.b1`:** 13,000 tons daily -> peak single-day record (avg ~4,000–5,000/day)
- **`eee` `lesson_3_4.b1`:** 107 of the colonists were soldiers/gentlemen -> most of the 108 colonists

_Note: US spellings (`toward`→`towards`, `judgment`→`judgement`, `airplane`→`aircraft`) and `,died` spacing inside voiced prose are normalized cleanly at **print render time** (`£0.00` TTS)._
