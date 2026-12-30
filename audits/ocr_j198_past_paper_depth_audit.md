# Cambridge OCR GCSE (9–1) Ancient History (J198) — Past-Paper & Specification Depth Audit

> **Audit Mode:** Strictly **READ-ONLY** across all curriculum data, prose, audio, PDFs, and scripts. Zero curriculum files modified, zero TTS synthesized, zero git commits/pushes made.  
> **Date:** 23 December 2026  
> **Protocol:** Step 7 (*Real Past-Paper Stimulus Stress Test & Surgical Remediation Protocol*), `.agents/skills/exam-specification-word-lock-engine/SKILL.md` & `.agents/AGENTS.md` §4.3 (*Exam-Success Priority vs. Cosmetic Readability Lock*).  
> **Scope:** All 4 live OCR J198 units (`ocr_persian_empire`, `ocr_alexander`, `ocr_foundations_of_rome`, `ocr_cleopatra`). Excluded future/unbuilt options: `ocr_tyranny_democracy`, `ocr_pericles_athens`, `ocr_hannibal`, `ocr_britannia`.

---

## 1. Executive Dashboard (Ranked by Remediation Urgency)

| Rank | Unit (`code`) | Type | Lessons / Blocks / Words (Avg/Blk) | `< 95w` / `95–109w` | Spec Word-Lock & Calibration | RED Gaps | AMBER Hotspots | Hygiene / Format Flags | Priority Fix Track |
|---:|---|---|---|---|---|---:|---:|---|---|
| **1** | **`ocr_persian_empire`** (`J198/01-A`) | Period Study (`60m + 5 SPaG`) | `12` / `60` / **`6,431w`** (`107.2w`) | **3** / `38` | `0` KT gaps · `60/60` cal. pass · `0` off-spec stems | **1** *(Magi duties)* | **5** *(Hdt 3.159 reprisals, `Behistun` alias, Demaratus-at-Darius, Cambyses madness extras, crowding in L3.2 & L4.3)* | **CRITICAL:** Dup. sentences in `L1.3 B3`; leaked meta-note in `L1.3 B4`; **10/12 `exam_practice` Q3 & 3/3 Mock Q3** use wrong Period Study stem | **Mixed:** Surgical delta TTS (`L1.3 B3–B4`, `L2.3 B3`, optional 3 `<95w` blocks) + `$0.00` TTS Q3 stem/model overhaul |
| **2** | **`ocr_foundations_of_rome`** (`J198/02-A`) | Longer Period Study (`60m + 5 SPaG`) | `12` / `60` / **`6,907w`** (`115.1w`) | **0** / `6` | `0` KT gaps · `60/60` cal. pass · `0` off-spec stems | **0** | **4** *(Twelve Tables explicit rights, Polybius 3.22 Carthage treaty in NB, L1.3 & L4.3 crowding, Dionysius bias nuance)* | **HIGH:** `8` cross-block 9-gram spec-paste overlaps + typo `"Tarquin's"` (`L2.1 B1–B2`); mixed `'`/`’` (`L1–6` vs `L7–12`); **11/12 `exam_practice` Q3 & 3/3 Mock Q3** wrong Period Study stem | **Mostly `$0.00` TTS** (`11` EP3 + `3` Mock Q3 stems/models); optional delta TTS de-robotisation of pasted spec clauses & `L4.3 B5` rights polish |
| **3** | **`ocr_cleopatra`** (`J198/02-C`) | Roman Depth Study (`45m`, App. `5h`) | `12` / `60` / **`6,342w`** (`105.7w`) | **2** / `40` | `0` KT gaps · `60/60` cal. pass · `0` off-spec stems | **0** | **5** *(BM young-woman head `0` hits in NB; Plutarch ~140-yr/moral-bio gap in NB; `Crete` omitted in Antony 36 summary; `Naso` jibe; `2` `<95w` blocks)* | Typo `"son Visually"` (`L2.1 B5`); awkward clause (`L2.2 B5`); Q11–Q15 format **100% aligned** | **Mostly `$0.00` TTS** (`L2.1 B5`/`L2.2 B5` text hygiene can wait for any delta wave); optional tiny delta TTS (`L1.1`, `L2.1`, `L3.3 B4`, `L4.1 B4`) |
| **4** | **`ocr_alexander`** (`J198/01-D`) | Greek Depth Study (`45m`, App. `5f`) | `12` / `60` / **`6,363w`** (`106.0w`) | **0** / `48` | `0` KT gaps · `60/60` cal. pass · `0` off-spec stems | **0** | **4** *(No `Cleitarchus`/Vulgate mention in NB or L3; Lysimachus coin reverse `Athena/Nike` absent from NB; `7/12` lessons have only `2` L3 sources; lean `48/60` blocks)* | **Cleanest unit:** `0` dupes, `0` typos, `0` `<95w` blocks; Q16–Q20 format **100% aligned** | **`$0.00` TTS** (add 3rd Layer 3 witness to `7` lessons + `Cleitarchus`/Vulgate note in `L1.2`/`L4.3` L3 drawers) |

> **Key Takeaway:** Passing `audit_gcse_spec_word_lock.cjs --strict` (`0` gaps on all 4 units) and `audit_model_calibration.cjs --strict` (`240/240` questions passing) **masked a major Period-Study exam-technique bug**: **21 of 24 `exam_practice` Q3 (`10m`) stems and 6 of 6 Mock Paper Q3 (`10m`) stems** in `ocr_persian_empire` and `ocr_foundations_of_rome` teach the **wrong question type** (*"evaluate how accurate..."* / *"explain how far..."* instead of OCR's actual AO1+AO3 Q3 stem: *"Using details from Passage A and your own knowledge, what can we learn about..."*). Conversely, **both Depth Studies (`ocr_alexander` and `ocr_cleopatra`) hit 100% of prescribed Appendix 5f / 5h sources in Layer 3** and mirror OCR's Q16–Q20 / Q11–Q15 exam format faithfully.

---

## 2. Automated Baseline Gates & Cross-Unit Structural Findings

### 2.1 Read-Only Automated Script Results

| Check | `ocr_persian_empire` | `ocr_alexander` | `ocr_foundations_of_rome` | `ocr_cleopatra` |
|---|---|---|---|---|
| `spec_unit_registry.json` entry | ✅ `J198/01-A` | ✅ `J198/01-D` | ✅ `J198/02-A` | ✅ `J198/02-C` |
| `audit_gcse_spec_word_lock.cjs --strict` | ✅ `48` clauses · `0`/`0` gaps | ✅ `48` clauses · `0`/`0` gaps | ✅ `73` clauses · `0`/`0` gaps | ✅ `62` clauses · `0`/`0` gaps |
| `audit_exam_question_spec_lock.cjs --strict` | ✅ `0` off-spec stems | ✅ `0` off-spec stems | ✅ `0` off-spec stems | ✅ `0` off-spec stems |
| `audit_model_calibration.cjs --strict` | ✅ `60/60` pass | ✅ `60/60` pass | ✅ `60/60` pass | ✅ `60/60` pass |
| `audit_readability.cjs` (non-blocking ref., `AGENTS.md §4.3`) | ✅ `0` viol. · FK `15.5` (Prose `14.5`, 3+syl `13.3%`, 9 lang. warn >115w) | ✅ `0` viol. · FK `16.3` (Prose `14.8`, 3+syl `18.0%`*) | ✅ `0` viol. · FK `16.2` (Prose ~`15`, 12+ lang. warn >115w) | ✅ `0` viol. · FK `16.8` (Prose `15.4`, 3+syl `20.9%`*, 2 warn >115w) |
| Layer 3 Primary Sources (`total`) | `36` (`3`/lesson) | `29` (**7 lessons have only `2`**) | **`60` (`5`/lesson)** | `36` (`3`/lesson) |
| `essay_source_trios` (Depth Studies) | N/A | `3` trios | N/A | `4` trios |
| SPaG Tagging on Q5/Q15/Q20 (`EP5`) | ✅ `12/12` (`+5 SPaG`) | ✅ `0/12` (`0 SPaG`) | ✅ `12/12` (`+5 SPaG`) | ✅ `0/12` (`0 SPaG`) |
| Mock Papers (`3` HTML + `3` MS HTML + R2 PDFs) | ✅ `3/3` local HTML + R2 PDF | ✅ `3/3` local HTML + R2 PDF | ✅ `3/3` local HTML + R2 PDF | ✅ `3/3` local HTML + R2 PDF |
| `verify_unit_freshness.cjs` | ⚠️ Local `ocr_persian_empire_textbook.pdf` absent (present in `r2_pdfs_sync_manifest.json`) | ⚠️ Local `ocr_alexander_textbook.pdf` absent (in R2 manifest) | ⚠️ Local `ocr_foundations_of_rome_textbook.pdf` absent (in R2 manifest) | ⚠️ Local `ocr_cleopatra_textbook.pdf` absent (in R2 manifest) |
| `data/` vs `public/data/` parity | Matches (`public/data/` minified + `extra_videos`); `L1.3 B3–B4` glitches confirmed live in `public/data/` | Matches (`public/data/` minified + `extra_videos`) | Matches (`public/data/` minified + `extra_videos`) | Matches (`public/data/` minified + `extra_videos`) |

*\*Note on Readability (`AGENTS.md §4.3`): Zero blocking readability violations exist on any OCR unit. Elevated 3+syllable percentages in `ocr_alexander` (`18.0%`) and `ocr_cleopatra` (`20.9%`) are driven by mandatory Classical proper nouns and prescribed terms (*Cleopatra, Caesarion, proskynesis, Aristobulus, Alexandria, Triumvirate*). Do **not** rewrite finished Studio audio solely to lower cosmetic FK/3+syl metrics.*

### 2.2 OCR J198 Exam-Series & Format Adjustments (2019–2025)

1. **Component Code Split & Re-Merge (2020–2023):**
   - Standard combined 2-hour papers: **`J198/01`** (*Greece and Persia*) and **`J198/02`** (*Rome and its neighbours*) — sat in June 2019, restored in June 2023, June 2024, and June 2025.
   - Pandemic/autumn split component codes (Nov 2020, Nov 2021, June 2022): `J198/11` (*Persian Empire*), `J198/12` (*Alexander the Great* Greek Depth), `J198/21` (*Foundations of Rome*), `J198/22` (*Cleopatra* Roman Depth). Curriculum content and question tariff remained identical.
2. **September 2024 SPaG Administrative Update:**
   - OCR updated SAMs/mark schemes in September 2024 with formal guidance (*"Awarding Spelling, Punctuation and Grammar to scripts with a coversheet"*) clarifying SPaG marking on Period Study Q5* (`+5 SPaG`) for candidates using scribes or word processors. **No changes** were made to live question paper structures, AO weightings, or Appendix `5f`/`5h` prescribed source lists.
3. **Why Period Study Q3 (`10m`) Must NOT Ask *"How Accurate?"*:**
   - Confirmed by **every retrieved real 2019–2025 OCR Period Study paper** (`J198/01` & `J198/02`) AND our own spec JSONs (`exam_structure.overview`):
     - **Period Study Q3 (`10m` = `5 AO1 + 5 AO3`):** ALWAYS *"Using details from Passage A and your own knowledge, **what can we learn about** [feature/event/character]?"* — **zero provenance/reliability evaluation expected.**
     - **Period Study Q4 (`15m` = `5 AO1 + 5 AO2 + 5 AO3`):** *"Using details from Passage A and your own knowledge, **explain why / how far / how different / how significant**..."*
     - **Period Study Q5* (`20m + 5 SPaG` = `10 AO1 + 10 AO2 + 5 SPaG`):** *"‘...’ **How far / To what extent** do you agree?"* (For `Foundations of Rome`, must span **at least two eras**).
     - **Depth Study Q12/Q17 (`5m AO3`):** *"What can we learn from Passage/Source..."*
     - **Depth Study Q13/Q18 (`5m AO3`):** *"Using details from Passage/Source, **how accurate**..."*
     - **Depth Study Q14/Q19 (`10m` = `5 AO1 + 5 AO2`):** Second-order explanation (**no source evaluation**).
     - **Depth Study Q15*/Q20* (`20m` = `5 AO1 + 5 AO2 + 10 AO3`):** Evaluative essay analysing **prescribed ancient sources** + own knowledge (`0 SPaG`).

---

## 3. Unit-by-Unit Deep Audit & Real 2019–2025 Past-Paper Stress Test

### 3.1 `ocr_persian_empire` — J198/01 Section A: The Persian Empire, 559–465 BC

- **Stats:** `12` lessons · `60` narrative blocks · `6,431w` (`107.2w/blk`, `535.9w/lesson`) · `36` Layer 3 sources (`3/lesson`) · `3` mocks (`60m + 5 SPaG`, R2 PDFs present).
- **Thin Blocks (`< 95w` — AMBER flag):**
  - `L1.2 B4` (*Sending Kidnapped Gods Home Across the Tigris*): **`90w`**
  - `L1.3 B2` (*Three Empires on One Doorway and the First "Paradise"*): **`94w`**
  - `L2.2 B4` (*Green Basalt Testimony: Udjahorresnet and Pharaoh "Mesuti-Re"*): **`94w`**
  - *(Plus `38/60` blocks sit in `95–109w`; `9` language warnings exceed `115w`, peaked by `L3.2 B5` `133w` and `L1.3 B3` `131w` — bloated by duplication.)*

#### Copy-Paste, Meta-Text & Exam-Format Bugs (`ocr_persian_empire`)
1. **🔴 BLATANT DUPLICATE SENTENCE GLITCH (`L1.3 B3`, `131w` — live in `public/data/`):**  
   In `[3.2]`, two sentences are pasted twice back-to-back in slightly reworded form:
   > *"Raising the chamber six steps off the ground also obeyed Persian religious rules against a dead body touching sacred earth. **Builders raised the tomb six stepped tiers off the ground to respect Zoroastrian earth purity.** Later ancient writers described a golden coffin inside beside a short inscription asking visitors not to begrudge Cyrus his memorial. **Beside a golden coffin and Babylonian tapestries, a short Persian inscription asked visitors not to begrudge Cyrus that small patch of stone.**"*  
   - **Fix Type:** **Delta Studio TTS** (`1` block) + 6-surface freshness closeout.
2. **🔴 LEAKED EXAM-COACHING META-NOTE IN STUDENT PROSE (`L1.3 B4`, `117w` — live in `public/data/`):**  
   > *"Pasargadae’s tomb proves Cyrus’s body returned home to Persis **(for OCR Period Study exams prioritise Herodotus’s Massagetae account rather than non-spec later stories).**"*  
   - Voice-over reads a parenthetical syllabus instruction mid-story; also uses `Cyrus’s`/`Herodotus’s` instead of the unit's `Cyrus’`/`Herodotus’` convention. Note that Xenophon *Cyropaedia* 8.7 IS shown in `L1.3` Layer 3 `S3` — the note should live in `teacher_notes`/`examiner_tip`, not voiced prose!  
   - **Fix Type:** **Delta Studio TTS** (`1` block) + move exam advice to `examiner_tip` (`$0.00`).
3. **🟠 WRONG PERIOD STUDY Q3 (`10m`) FORMAT (`10/12` `exam_practice` + `3/3` Mock Papers):**
   - Only `L2.1 Q3` and `L2.2 Q3` use the real OCR stem (*"Using details from Passage A and your own knowledge, what can we learn about..."*).
   - `L1.1, L1.2, L1.3, L2.3, L3.1, L3.2, L4.1, L4.3` ask *"evaluate how accurate..."*, and `L3.3, L4.2` ask *"evaluate how fully..."* — and all `10` omit `"and your own knowledge"`. Moreover, **`8/12` Q3 model answers** spend marks evaluating bias/propaganda/date-gaps (Depth Q18 skill!).
   - Mock Papers `1–3` Q3 all ask *"Using Passage A and your own knowledge, explain how far..."* `[10]` (Q4-style evaluative stem instead of Q3 *"what can we learn about..."*).
   - **Fix Type:** **`$0.00` TTS** (`exam_practice` + mock HTML/MS recompile + `examiner_memory_bank` Q3 regex tightening).

#### Real 2019–2025 Past-Paper Stimulus Stress Test (`ocr_persian_empire`)

| Series & Q | Real Question / Stimulus Focus | Narrative Coverage | Status | Fix Track |
|---|---|---|---|---|
| **June 2019 Q1(a)** | Two naval powers joining Persia after Cambyses' accession | `L2.1 B3`: Phoenicians, Cyprus, Samos (Polycrates' 40 triremes), Ionians | **GREEN** | — |
| **June 2019 Q1(b)** | Reason Herodotus called Cambyses a madman | `L2.2 B1` & `L2.3 B1`: Apis bull stabbing, burning Amasis' mummy, murdering Bardiya/Smerdis *(Prexaspes' son & sister-wife marriage omitted)* | **GREEN** *(AMBER note)* | Optional `$0.00` L3 / `exam_practice` model mention |
| **June 2019 Q1(c)** | **One duty of the Magi in Persia** | `L2.3 B3` calls Gaumata *"a Median priest"* / *"the Magian"* — **0 explicit duties** in `narrative_blocks`, `sources`, or `vocab`! | **RED** | **Delta Studio TTS** (`1` sentence added to `L2.3 B3` or `L3.1 B4`: dreams/omens, sacrifices, sacred chants, funeral purity) |
| **June 2019 Q2** | Outline Darius' expedition to Scythia `[6]` | `L3.2 B2`: Bosporus boat-bridge (Mandrokles), Danube bridge, scorched-earth retreat, bird/mouse/frog/arrows riddle, Histiaeus, Megabazus/Thrace/Macedon | **GREEN** | — |
| **June 2019 Q3/4** | Passage A: Hdt 7.211–212 — Thermopylae `[10/15]` | `L4.2 B3–B4`: Spartan hair-combing, Demaratus, Phocian wall, Immortals, feigned retreats, Ephialtes/Anopaea, Thespians/Thebans, Dieneces | **GREEN** | Realign `L4.2 Q3` stem (`$0.00`) |
| **June 2019 Q5*** | *‘Cyrus was the greatest of the Achaemenid kings.’* `[20+5]` | Strong coverage across all 4 kings (Cyrus L1.1–1.3, Cambyses L2.1–2.3, Darius L3.1–3.3, Xerxes L4.1–4.3) | **GREEN** | — |
| **Nov 2021 Q1(a)–(c)** | Sardis/Croesus; Massagetae; reason Cambyses invaded Egypt | `L1.1 B4`, `L1.3 B4`, `L2.1 B1` (Nitetis story + grain/last rival superpower) | **GREEN** | — |
| **Nov 2021 Q1(d)** | Former Spartan king advising **both** Darius and Xerxes (`Demaratus`) | `L4.1 B1` & `L4.2 B3` show Demaratus advising **Xerxes** only; doesn't mention his earlier asylum/advisory role under Darius | **AMBER** | Add 6 words in `L4.1 B1` during any delta TTS wave (or `$0.00` in `L4.1` `exam_practice`) |
| **Nov 2021 Q2** | Outline Darius' building projects `[6]` | `L3.1 B2–B3`: Susa (DSf), Persepolis (Apadana, terrace), Egyptian Red Sea canal | **GREEN** | — |
| **Nov 2021 Q3/4** | Passage A: Hdt 3.159 — Darius' crackdown at Babylon `[10/15]` | `L3.1 B1` covers Nidintu-Bel, Arakha & Zopyrus; **omits Herodotus' 3,000 impaled nobles & demolished walls/gates** from NB (present in L3 `S1`) | **AMBER** | `$0.00` (`L3.1 S1` covers it) or 1-clause delta TTS in `L3.1 B1` |
| **Nov 2021 Q5*** | *‘Cyrus was the Persian King most determined to expand.’* `[20+5]` | Full comparative span across all 4 kings | **GREEN** | — |
| **June 2022 Q2** | Outline main features of Battle of Salamis `[6]` | `L4.3 B1–B2`: Themistocles, Sicinnus, Egyptian squadron, 370–380 triremes, ramming, jammed fleet, Ariabignes, Psyttaleia | **GREEN** | — |
| **June 2022 Q3/4** | Source A: Cyrus Cylinder — how Cyrus wished to be seen & Cyrus vs Cambyses `[10/15]` | `L1.2 B3–B4` (90w `B4`!) & `L2.2 B3–B4` (94w `B4`!) — rich proof; `L1.2 B4` and `L2.2 B4` slightly lean (`<95w`) | **GREEN** *(thin blocks)* | Optional delta TTS pad +$0.00 Q3 stem fix |
| **June 2022 Q5*** | *‘Building projects were the Persians' greatest achievement.’* `[20+5]` | Pasargadae (`L1.3`), Susa/Persepolis/Canal (`L3.1`), Xerxes' Gate of All Nations/Hadish/100 Columns (`L4.3`) | **GREEN** | — |
| **June 2023 Q1(a)–(b)** | Two parts of Pasargadae; two kings/queens Cyrus fought | Gate R, Palaces S/P, *pairidaeza*, Tomb (`L1.3`); Astyages, Croesus, Nabonidus, Tomyris (`L1.1–1.3`) | **GREEN** | — |
| **June 2023 Q3/4** | Passage A: Bisitun (Gaumata/Ahuramazda) — nature of Darius; Darius vs Cambyses | `L2.3 B5` & `L3.1 B1/B4` strong — **NB uses `Bisitun` only, zero `Behistun` alias** (OCR papers often print `Behistun`, which sits only in L3) | **AMBER** | Add `"(also called Behistun)"` in `L2.3 B5` during delta TTS (zero risk) |
| **June 2023 Q5*** | *‘Strength was all due to Cyrus.’* `[20+5]` | All 4 reigns well balanced | **GREEN** | — |
| **June 2024 Q1(a)–(c)** | Overthrown ruler 522 BC; 2 Darius projects; region revolting 499 BC | Bardiya/Smerdis/Gaumata; Susa/Persepolis/Canal; Ionia 499 BC | **GREEN** | — |
| **June 2024 Q2** | Outline how Cyrus treated conquered peoples `[6]` | `L1.1 B2` (Astyages spared), `L1.2 B3–B5` (Babylon, gods returned, Jews/Ezra), `L1.1 B5` (Croesus) | **GREEN** | — |
| **June 2024 Q3/4** | Passage A: Xerxes `XPa` (Gate of All Nations) — self-image & predecessor influence | `L4.3 B4` explicitly cites **`XPa`**, Gate of All Nations, *lamassu*, Ahuramazda, completing Darius' Apadana | **GREEN** | — |
| **June 2024 Q5*** | *‘Persian kings were civilised and tolerant.’* `[20+5]` | Balanced toleration vs violence (Tyre/Miletus/Eretria/Babylon/Egypt taxes) | **GREEN** | — |
| **June 2025 Q1(a)–(c)** | King of Lydia; chief Persian god; two consequences of Ionian Revolt | Croesus; Ahuramazda; Miletus destroyed, Didyma burned, Artaphernes' land/tax reforms, Darius vowed revenge (`L3.2 B5`) | **GREEN** | — |
| **June 2025 Q2** | Outline Darius' changes to running the empire `[6]` | `L3.1 B5`: 20 satrapies, fixed silver/gold tribute, gold Daric, Royal Road (1,677 mi, 111 stations), King's Eyes & Ears | **GREEN** | — |
| **June 2025 Q3/4** | Passage A: Salamis messenger (ramming, Phoenician ship, narrow strait) `[10/15]` | `L4.3 B2`: bronze rams, Phoenician/Cypriot ships jammed, snapped oar-banks, Aeschylus *Persians* | **GREEN** | Realign `L4.3 Q3` stem (`$0.00`) |
| **June 2025 Q5*** | *‘Only aim of Persian kings was to live up to Cyrus' example.’* `[20+5]` | Strong continuity/contrast across Cyrus, Cambyses, Darius, Xerxes | **GREEN** | — |

- **Non-Prescribed Ancient Evidence Coverage (`ocr_persian_empire`):**  
  Herodotus (`NB✓ | L3✓`), Nabonidus Chronicle (`NB✓ | L3✓`), Cyrus Cylinder (`NB✓ | L3✓`), Bisitun/Behistun Inscription (`Bisitun NB✓ | Behistun L3✓`), Udjahorresnet (`NB✓ | L3✓`), Apis/Serapeum Stela (`NB✓ | L3✓`), Aeschylus *Persians* (`NB✓ | L3✓`), Xerxes `XPa`/`XPf`/`XPh` (`NB✓ | L3✓`), Persepolis Fortification Tablets (`NB✓ | L3✗`), Ezra/Isaiah (`NB✓ | L3✓`), Plutarch *Cimon* 13 (`NB✓ | L3✓`), Arrian 6.29 Tomb (`L3✓`), Xenophon *Cyropaedia* 8.7 (`L3✓`). **Superb archaeological-literary balance.**
- **Crowding Note (AMBER):** `L3.2` (`577w`: India + Aegean + Scythia + Athens 507 BC + Ionian Revolt 499–493 BC) and `L4.3` (`559w`: Salamis + Plataea + Mycale + Persepolis + Eurymedon + Famous Peace + 465 BC) pack 5–6 major topics per lesson, though all named details remain accurate and crisp.

---

### 3.2 `ocr_foundations_of_rome` — J198/02 Section A: The Foundations of Rome, 753–440 BC

- **Stats:** `12` lessons · `60` narrative blocks · **`6,907w`** (`115.1w/blk`, `575.6w/lesson` — **highest word density of all 4 OCR units!**) · **`60` Layer 3 sources (`5/lesson`)** · `3` mocks (`60m + 5 SPaG`, R2 PDFs present).
- **Thin Blocks (`< 95w`):** **`0`** (only `6/60` blocks sit in `95–109w`).

#### Hygiene, Robotic Spec-Paste & Exam-Format Bugs (`ocr_foundations_of_rome`)
1. **🟠 `8` Cross-Block 9-Word N-Gram Overlaps & Verbatim Spec-Clause Stuffing:**  
   Unnatural verbatim specification clauses are spliced straight into narrative sentences (and repeated across blocks!):
   - `L1.1 B3` / `L2.3 B5` / `L3.3 B4` / `L4.3 B5` share `"the nature and origin of the historical evidence for this period"`.
   - `L2.1 B1` & `L2.1 B2` repeat verbatim **`"the importance of the Tarquin's personal wealth in gaining popularity"`** — including an **apostrophe error** (`"Tarquin's"` instead of `"Tarquin’s"` / `"Tarquins’"`).
   - `L1.3 B2`: *"...to launch **Tullus Hostilius' conflict with Alba Longa**."* (repeats king's full name mid-sentence).
   - `L1.3 B4` & `B5`: repeats *"**Ancus Marcius' expansion of Rome**"* across adjacent blocks.
   - `L3.2 B1`: robotic 24-word paste: *"**Military challenges to the early Republic and the Roman response, including the Battle of Silva Arsia, the invasion of Lars Porsena and the Battle of Lake Regillus**, followed."*
   - `L3.3 B1`: robotic 23-word paste: *"**The impact of the foundation of the Republic upon the plebeian and patrician class, in particular the tensions developing between the two groups**, grew sharp."*
   - *(Also **apostrophe inconsistency**: `L1–L6` use `105` straight `'` / `0` curly `’`; `L7–L12` use `2` straight `'` / `49` curly `’`, indicating a two-pass authoring seam.)*
   - **Fix Type:** Optional polish during any delta Studio TTS wave (strictly *after* fixing higher-priority `ocr_persian_empire` defects — note `audit_gcse_spec_word_lock.cjs --strict` must still pass `0` gaps!).
2. **🟠 WRONG PERIOD STUDY Q3 (`10m`) FORMAT (`11/12` `exam_practice` + `3/3` Mock Papers):**
   - `11/12` `exam_practice` Q3 stems ask *"evaluate how accurate..."* (Depth Study Q13/Q18 provenance skill); even the lone `"what can we learn"` item (`L1.3 Q3`) says `"evaluate what we can learn"`, and **12/12 Q3 stems omit `"and your own knowledge"`**. `2/12` Q3 model answers discuss bias/reliability/date-gaps.
   - Mock Papers `1–3` Q3 all ask *"Using Passage A and your own knowledge, explain how far..."* `[10]`.
   - **Fix Type:** **`$0.00` TTS** (`exam_practice` + mock HTML/MS recompile).

#### Real 2019–2025 Past-Paper Stimulus Stress Test (`ocr_foundations_of_rome`)

| Series & Q | Real Question / Stimulus Focus | Narrative Coverage | Status | Fix Track |
|---|---|---|---|---|
| **June 2019 Q2** | Outline how Republic stopped Superbus returning `[6]` | `L3.1 B3–B5` & `L3.2 B1–B2`: dual consuls, Tarquin conspiracy/Vindicius/Brutus' sons, Publicola, Silva Arsia, Lars Porsena | **GREEN** | — |
| **June 2022 Q3/4** | Passage A: Numa & Ancus vs first four kings `[10/15]` | `L1.2` & `L1.3 B1–B5`: Romulus, Numa (Janus, Egeria, priesthoods), Tullus (Horatii/Curiatii, Alba, *provocatio*), Ancus (oak boards, fetials, Aventine, Pons Sublicius, Ostia) | **GREEN** | Realign `L1.3 Q3` stem (`$0.00`) |
| **June 2023 Q1(a)–(c)** | Alba Longa/Numitor; 2 ways Republic gave plebs power; event after Verginia | `L1.1 B1–B2`; `L4.1 B4`, `L4.2 B3`, `L4.3 B4`; `L4.3 B2–B3` (Second Secession) | **GREEN** | — |
| **June 2023 Q2** | Outline foundation of Rome by Romulus `[6]` | `L1.1 B2`: Rhea Silvia, Mars, she-wolf, Faustulus, Numitor, augury/12 vultures, Palatine, Remus | **GREEN** | — |
| **June 2023 Q3/4** | Passage A: Ardea / Rutuli, forced labour & how kings kept control `[10/15]` | `L2.3 B1–B4`: armed bodyguards, executions, Turnus Herdonius, forced sewer/ditch labour, Ardea siege *(all present!)* | **GREEN** | Realign `L2.3 Q3` stem (`$0.00`) |
| **June 2023 Q5*** | *‘War was the most significant factor, 753–440 BC.’* `[20+5]` | Rich multi-era political/religious/social/military evidence across KT 1–4 | **GREEN** | — |
| **June 2024 Q1(a)–(c)** | Servius childhood myth; plebeian problems before 1st Secession; 2 Romulus events | `L2.2 B1` (flames around head, Ocresia); `L3.3 B2–B3` (*nexum*, *tributum*, scarred centurion, patrician monopoly); `L1.2` | **GREEN** | — |
| **June 2024 Q2** | Outline how Lucius Junius Brutus created the Republic `[6]` | `L3.1 B1–B4`: Lucretia oath, Tribune of Celeres, Forum exile vote, Ardea camp, *regnum* oath, dual consuls, executed sons | **GREEN** | — |
| **June 2024 Q3/4** | Passage A: **Gaius Canuleius (445 BC)** — intermarriage/consulship & why pleb lives didn't improve `[10/15]` | `L4.3 B2` (Table XI ban) & `L4.3 B4` (Gaius Canuleius, *Lex Canuleia*, Military Tribunes with Consular Power, Censors 443 BC, 440 BC famine) + `L4.3 S4`! | **GREEN** | Realign `L4.3 Q3` stem (`$0.00`) |
| **June 2024 Q5*** | *‘All of Rome’s kings failed.’* `[20+5]` | Complete 7-king evaluation across KT 1–2 | **GREEN** | — |
| **June 2025 Q1(a)–(b)** | One Superbus building; one Romulus childhood myth | `L2.3 B3` (Capitoline Temple, Cloaca Maxima, Circus Maximus stands); `L1.1 B2` | **GREEN** | — |
| **June 2025 Q1(c)** | **Two rights said to be granted by the Twelve Tables** `[2]` | `L4.3 B5` mentions *"thirty-day debt grace, 15-pound fetters, and paterfamilias rights"* inside an evidence-critique block; `L4.3 B1` only lists *"summons, theft, family, and debt"* — **no crisp list of plebeian legal rights** (e.g., published law ending arbitrary consular rulings, 30-day debt grace, limit on chain weight, right of assembly appeal) | **AMBER** | `$0.00` clarify in `L4.3 S1` / `EP1` model, or sharpen `L4.3 B1/B5` in any delta TTS pass |
| **June 2025 Q2** | Outline how Etruscan kings improved Rome `[6]` | `L2.1 B3` (Cloaca Maxima, Forum, Circus Maximus), `L2.2 B4` (*agger*/tribes/Diana), `L2.3 B3` (Capitoline Temple, vaulted sewer) | **GREEN** | — |
| **June 2025 Q3/4** | Passage A: **Lars Porsena & Gaius Mucius Scaevola**; importance of individuals `[10/15]` | `L3.2 B2` (Horatius Cocles, Mucius/pay-clerk/altar fire/300 youths, Cloelia) + `L3.1` (Brutus, Publicola) + `L3.2 B3` (Tacitus/Pliny revisionism!) | **GREEN** | Realign `L3.2 Q3` stem (`$0.00`) |
| **June 2025 Q5*** | *‘Ancient historians only tell us about Roman successes, 753–440 BC.’* `[20+5]` | Strong failures/discord: Porsena surrender (`L3.2 B3`), *nexum*/debt (`L3.3`), decimation (`L4.2 B5`), famines (`L4.1 B5`, `L4.3 B4`), Gallic fire (`L3.3 B4`/`L4.3 B5`), tyrannical Decemvirs | **GREEN** | — |

- **Ancient Author & Archaeological Evidence Coverage (`ocr_foundations_of_rome`):**  
  Livy (`NB✓ | L3✓`), Dionysius of Halicarnassus (`NB✓ | L3✓` — though `L1.1 B3` states pro-Greek aim while later blocks could highlight *why* he flatters Rome), Fabius Pictor (`NB✓ | L3✗`), Cicero *De Re Publica* (`NB✓ | L3✓`), Polybius 6.55 Horatius (`NB✓ | L3✓`), **Polybius 3.22 509 BC Carthage treaty** (`NB✗ | L3✓` — **AMBER** link opportunity to Pyrgi Tablets in `L2.3 B5`), Tacitus & Pliny (`NB✓ | L3✓`), Lapis Niger (`NB✓ | L3✓`), Pyrgi Gold Tablets (`NB✓ | L3✓`), Lapis Satricanus (`NB✓ | L3✓`), François Tomb/Claudius Lyon Tablet (`NB✓ | L3✓`), Capitoline She-Wolf & Villanovan hut urns (`NB✓ | L3✓`), **Fabii at Cremera 479 BC** (`NB✗ | L3✓` — nice supporting detail in `L4.2 S3`).
- **Crowding Note (AMBER):** `L1.3` (`593w`: 3 full kings) and `L4.3` (`566w`: Terentilius Harsa, Decemvirates, Twelve Tables, Verginia, Second Secession, Valerio-Horatian Laws, Canuleius, Military Tribunes, Censors, 440 BC famine) are high-density capstone lessons.

---

### 3.3 `ocr_cleopatra` — J198/02 Section C: Cleopatra: Rome and Egypt, 69–30 BC

- **Stats:** `12` lessons · `60` narrative blocks · **`6,342w`** (`105.7w/blk`, `528.5w/lesson` — leanest total word count) · `36` Layer 3 sources (`3/lesson`) · `4` `essay_source_trios` · `3` mocks (`45m`, `0 SPaG`, R2 PDFs present).
- **Thin Blocks (`< 95w` — AMBER flag):**
  - `L3.3 B4` (*Summer 32 BC: Defectors and Seizing Antony’s Will*): **`93w`**
  - `L4.1 B4` (*Spring 31 BC: Agrippa Storms Methone and Cuts Supplies*): **`93w`**
  - *(Plus `40/60` blocks sit in `95–109w`.)*

#### Hygiene & Exam-Format Findings (`ocr_cleopatra`)
1. **Minor Copy-Edit Flags:**
   - `L2.1 B5 [5.2]`: Mid-sentence capitalisation typo: `"Together, mother and son **V**isually assured Egyptian priests..."`.
   - `L2.2 B5 [5.2]`: Slightly garbled syntax: `"Part of the 34 BC Donations of Alexandria lands like Parthia had not even been conquered..."`.
   - **Exam Format (`Q11–Q15*`):** ✅ **100% aligned** with OCR J198/02-C (Q11 5m AO1, Q12 5m *"What can we learn..."*, Q13 5m *"how accurate..."*, Q14 10m AO1+AO2, Q15* 20m AO1+AO2+AO3, `0 SPaG`). Note: `L1.1–L4.3` Q12/Q13 inline `q.sources` match their referenced letters cleanly.

#### Appendix 5h Prescribed Sources Matrix (`ocr_cleopatra`)

| Prescribed Source (Appendix 5h) | In `narrative_blocks`? | In Layer 3 `sources`? | Notes / AO3 Readiness |
|---|---|---|---|
| **Suetonius, *Life of Julius Caesar* 52** | ✅ (`4` hits: `L1.3`, `L2.3`) | ✅ (`L1.3 S3`, `L2.3 S3`) | Strong (Thalamegos, Oppius/Caesarion, Helvius Cinna); *Naso* remark absent |
| **Plutarch, *Life of Caesar* 48–49** | ✅ (`L1.2 B4`, `L1.3 B1`) | ✅ (`L1.2 S1–S2`, `L1.3 S1`) | Full coverage |
| **Plutarch, *Life of Antony* 24–33; 36–37; 51; 53; 55–69; 72–79; 81–86** | ✅ (`31` hits across `L1.1–L4.3`) | ✅ (`19` refs across `L1.1, L2.2, L3.1–L4.3`) | **AMBER AO3 gap in NB:** `0` NB mentions of Plutarch's ~140-yr date gap / Greek moral-biography purpose (present in L3 metadata only!) |
| **Cassius Dio, *Roman History* XLII 44–45; XLIII 27** | ✅ (`4` hits: `L1.3`, `L2.3`) | ✅ (`L1.2 S3`, `L1.3 S2`, `L2.3 S1`) | Full coverage |
| **Cicero, *Letter to Atticus* XV.15** | ✅ (`5` hits: `L2.3 B3`) | ✅ (`L2.3 S2`) | Exceptional — contemporary June 44 BC & Ammonius covered! |
| **Velleius Paterculus, *Roman History* 2.82–2.87** | ✅ (`5` hits: `L3.2`, `L4.1–4.2`) | ✅ (`L3.2 S3`, `L4.1 S2`, `L4.2 S2`, `L4.3 S3`) | Full coverage incl. Tiberian loyalist bias |
| **Horace, *Odes* 1.37** | ✅ (`3` hits: `L1.1`, `L4.3`) | ✅ (`L4.3 S3`) | Full coverage (*"fatal monster"*, *non humilis mulier*) |
| **Virgil, *Aeneid* 8.675–731** | ✅ (`2` hits: `L4.2 B5`) | ✅ (`L4.2 S3`) | Full coverage (Shield of Aeneas, Anubis, Apollo) |
| **Relief portraits of Cleopatra & Caesarion, Dendera** | ✅ (`L2.1 B5`, `L2.2 B1`) | ✅ (`L2.1 S3`, `L2.2 S2`) | Full coverage (Double Crown, cow-horns, sistrum) |
| **Coin of Cleopatra & Caesarion minted in Cyprus** | ✅ (`L2.1 B4`) | ✅ (`L2.1 S2`) | Full coverage (double cornucopia, sole legend) |
| **32 BC silver denarius (Armenia / *queen of kings*)** | ✅ (`L3.3 B3` `"denarii"`) | ✅ (`L3.3 S3`) | Full coverage (*CLEOPATRAE REGINAE REGUM*) |
| **Coin of Ptolemy Auletes (BM)** | ✅ (`L1.1` Auletes; coin note lean) | ✅ (`L1.1 S1`) | `S1` covers diadem/Dionysiac wreath/aegis fully |
| **Coin of Cleopatra (hairstyle & hooked nose, BM)** | ✅ (`L2.1 B2` Ascalon/hooked nose) | ✅ (`L2.1 S1`) | Full coverage |
| **Head of Cleopatra as a young woman (BM)** | **❌ `0` NB hits** | ✅ (`L1.1 S2`) | **AMBER:** Prescribed artefact absent from voiced prose (`portrait`/`bust`/`young woman`/`marble head` = `0`) |

*Summary: **8/8 literary** + **6/6 archaeological** prescribed sources = **100% Layer 3 coverage** (`13/14` in `narrative_blocks`).*

#### Real 2019–2025 Past-Paper Stimulus Stress Test (`ocr_cleopatra`)

| Series & Q | Real Question / Stimulus Focus | Narrative Coverage | Status | Fix Track |
|---|---|---|---|---|
| **June 2019 Q11(c)** | Two difficulties at start of reign `[2]` | `L1.2 B1–B3`: Ptolemy XIII, regents, Gabinians/Bibulus' sons, 50 BC low Nile flood/famine *(refusal to marry / Alexandrian view of Roman submission implicit)* | **GREEN** | — |
| **June 2019 Q12–13** | Passage C: Horace *Odes* 1.37 — Cleopatra's character & accuracy `[5/5]` | `L1.1 B3` & `L4.3 B5`: *"fatal monster"*, courage, *non humilis mulier* | **GREEN** | — |
| **June 2019 Q14** | Explain significance of Caesar relationship `[10]` | `L1.3 B2–B5` & `L2.3 B1–B2`: throne, Cyprus, Caesarion, Senate treaty, Rome visit | **GREEN** | — |
| **June 2019 Q15*** | Using Caesar & Antony to increase political power `[20]` | Full arc across KT 1–4 + `4` `essay_source_trios` | **GREEN** | — |
| **June 2022 Q6(a)–(c)** | Dynasty name; 2 reasons Antony gave land; 2 reasons suicide | Ptolemaic Dynasty; ship-timber/200 warships/Parthian aid; refused triumph chains/Dolabella/Arsinoe memory | **GREEN** | — |
| **June 2022 Q7–8** | Passage B: Suetonius *JC* 52 (incl. *Naso* remark) `[5/5]` | `L1.3 B4–B5` & `L2.3 B2`: Thalamegos, Caesarion/Oppius, Helvius Cinna *(Naso jibe absent from NB — unseen passage detail)* | **AMBER** *(minor)* | `$0.00` note in `L1.3 S3` / `EP` |
| **June 2022 Q9** | Why Antony & Cleopatra developed relationship `[10]` | `L3.1 B2–B4` & `L3.2 B2`: Tarsus, Dionysus/Aphrodite, Parthian aid, Arsinoe, Tarentum broken promise | **GREEN** | — |
| **June 2022 Q10*** | *‘Cleopatra was a successful queen of Egypt.’* `[20]` | `L2.1–L2.2` zero rebellions, famine granaries, Dendera, 37 BC gains vs Actium ruin | **GREEN** | — |
| **June 2023 Q11(a)–(c)** | 3 Antony suicide details; bed-sack; Octavia | `L4.3 B2` (Eros, belly, hoisted up window); `L1.3 B1`; `L3.2 B1` | **GREEN** | — |
| **June 2023 Q12–13** | Passage C: Plutarch *Antony* 36 — territory expansion `[5/5]` | `L2.2 B4–B5`: Phoenicia, Coele-Syria, Cyprus, Rough Cilicia, Nabataean borderlands, Judaean/Jericho estates *(minor: `Crete` omitted from list)* | **AMBER** *(minor)* | `$0.00` note in `L2.2 S3` |
| **June 2023 Q14** | Political & economic importance of Egypt for Rome `[10]` | `L1.1 B4`: wheat harvests, papyrus, glass, Red Sea luxury trade, treasury, senators' coup fear | **GREEN** | — |
| **June 2023 Q15*** | Actium vs another event — importance to Cleopatra `[20]` | Full arc KT 1–4 | **GREEN** | — |
| **June 2024 Q12–13** | Passage C: **Dio XLIII 27 & Cicero *Att.* XV.15** — visit to Rome `[5/5]` | `L2.3 B1–B3`: *Horti Caesaris*, *"friend and ally"*, Ammonius, *"I detest the Queen"*, arrogance | **GREEN** | — |
| **June 2024 Q14** | Difficulties after death of Ptolemy XII `[10]` | `L1.2 B1–B3`: Auletes' debt, Gabinians, Bibulus' sons, famine, Pothinus/Achillas/Theodotus, Arsinoe | **GREEN** | — |
| **June 2024 Q15*** | Sources on whether downfall caused by Antony–Octavian rivalry `[20]` | `L3.2–L4.1`: Brundisium, Tarentum, Lepidus/Sicily, Donations, will, Oath of Italy | **GREEN** | — |
| **June 2025 Q11(a)–(c)** | Ordered Arsinoe killed; 2 education features; 2 civil-war events 48–47 BC | Mark Antony (`L1.2 B5`/`L3.1 B4`); Mouseion/Library/rhetoric/geometry/9 languages (`L1.1 B2`); Ascalon/Pelusium/harbour fire/Pharos/Nile (`L1.2 B3`/`L1.3 B3`) | **GREEN** | — |
| **June 2025 Q12–13** | Passage C: **Plutarch *Antony* 53** — relationship `[5/5]` | `L3.2 B4`: Octavia brings 2,000 elite soldiers/supplies; Cleopatra diets thin & weeps | **GREEN** | *(Add Plutarch ~140-yr/bias line in NB during any delta TTS wave)* |
| **June 2025 Q14** | Significance of birth of Caesarion `[10]` | `L1.3 B5`, `L2.1 B4–B5`, `L3.3 B2`, `L4.3 B4`: heir, Dendera, *"King of Kings"*, Areius execution | **GREEN** | — |
| **June 2025 Q15*** | *‘Actium destroyed everything Cleopatra achieved.’* `[20]` | `L4.3 B1–B5`: Herod, Nabataeans, Companions in Death, mausoleum, *AEGYPTO CAPTA*, Augustus | **GREEN** | — |

---

### 3.4 `ocr_alexander` — J198/01 Section D: Alexander the Great, 356–323 BC

- **Stats:** `12` lessons · `60` narrative blocks · `6,363w` (`106.0w/blk`, `530.3w/lesson`) · **`29` Layer 3 sources** (**`7/12` lessons have only `2` sources!**) · `3` `essay_source_trios` · `3` mocks (`45m`, `0 SPaG`, R2 PDFs present).
- **Thin Blocks (`< 95w`):** **`0`** *(though **`48/60` blocks** sit tightly in `95–109w` — leanest uniform pacing of all 4 units)*.
- **Hygiene & Exam-Format Check:** ✅ **Cleanest unit across all 4!** `0` duplicate sentences, `0` cross-block 9-grams, `0` typos, `0` leaked meta-notes, and **`Q16–Q20*` 100% aligned** with OCR J198/01-D.

#### Appendix 5f Prescribed Sources Matrix (`ocr_alexander`)

| Prescribed Source (Appendix 5f) | In `narrative_blocks`? | In Layer 3 `sources`? | Notes / AO3 Readiness |
|---|---|---|---|
| **Plutarch, *Life of Alexander* 2–3; 6–9; 31–33; 38; 50–51; 73–77** | ✅ (`11` hits; content of all 6 spans covered) | ✅ (`L1.1 S1–S2`, `L1.2 S2`, `L2.3 S1 & S3`, `L3.1 S1`, `L4.3 S1`) | Full coverage (`74, 75, 77` cited individually; `6–9`/`31–33` content covered without range digits in NB) |
| **Diodorus Siculus, *Library of History* 16.91–16.94** | ✅ (`L1.2 B2`) | ✅ (`L1.2 S1`) | **AMBER:** Lost Vulgate source **`Cleitarchus`** = `0` hits in NB & `0` in L3 content (only `author` credit in `L1.2 S1`) |
| **Arrian, *Campaigns of Alexander* 1.11–1.16; 2.3; 2.24; 3.9–3.15; 3.18; 4.8–4.12; 4.28–4.30; 7.4; 7.14; 7.24–7.26; 7.28–7.30** | ✅ (`32` hits across `L1.3–L4.3`) | ✅ (`18` refs across `L1.2–L4.3`) | Full coverage (all 11 prescribed chapter spans in L3!) |
| **Alexander Mosaic (House of the Faun, Pompeii)** | ✅ (`L2.2 B1`) | ✅ (`L2.2 S1`) | Full coverage |
| **Alexander Sarcophagus (Sidon, Issus)** | ✅ (`L2.2 B1`) | ✅ (`L2.2 S2`) | Full coverage (Abdalonymus, lion-skin helmet) |
| **Babylonian Astronomical Diary tablet (Gaugamela, BM 36761)** | ✅ (`L2.3 B2`) | ✅ (`L2.3 S2`) | Full coverage (*"the king's troops deserted him"*) |
| **Silver tetradrachm of Lysimachus (BM 1919,0820.1)** | ⚠️ Partial (`L1.1 B5`: ram's horns only; **`Athena`/`Nike` reverse omitted from NB**) | ✅ (`L1.1 S3`) | **AMBER:** Add `Athena`/`Nike` + `Zeus Ammon` coin tie-in if `L1.1 B5` refreshed; fully in `S3` |
| **Silver tetradrachm of Ptolemy I (elephant scalp, BM 1987,0649.508)** | ✅ (`L3.3 B3`) | ✅ (`L3.3 S2`) | Full coverage |

*Summary: **3/3 literary** + **5/5 archaeological** prescribed sources = **100% Layer 3 coverage** (`8/8` present in `narrative_blocks`).*

#### Real 2019–2025 Past-Paper Stimulus Stress Test (`ocr_alexander`)

| Series & Q | Real Question / Stimulus Focus | Narrative Coverage | Status | Fix Track |
|---|---|---|---|---|
| **June 2019 Q20*** | *‘Not possible to learn facts about Alexander's character due to lack of contemporary sources.’* `[20]` | Ptolemy, Aristobulus, Royal Journals (*Ephemerides*), coins, Babylonian Diary all in NB; **`Cleitarchus` / Vulgate tradition = `0` hits** in NB/L3 | **AMBER** | **`$0.00`** add `Cleitarchus` & Vulgate comparison into `L1.2 S1` / `L4.3` L3 + `EP5` model *(bonus: add 3rd L3 source drawer to `7` thin-source lessons)* |
| **June 2020 Q20*** | *‘So many different stories about Alexander's death… impossible to say.’* `[20]` | `L4.3 B3–B4`: Royal Journals 12-day fever, *"cup of Heracles"*, Styx poison/mule's hoof/Antipater/Aristotle/Iolaus, uncorrupted corpse | **GREEN** | — |
| **June 2022 Q12–13** | Passage C: Plutarch *Alex.* 9 — Philip/Cleopatra Eurydice wedding & Attalus `[5/5]` | `L1.1 B4`: Cleopatra Eurydice, Attalus toast, *"bastard?"*, thrown cup, tripped Philip, exile | **GREEN** | — |
| **June 2022 Q14** | Changing attitude to Persians & customs `[10]` | `L3.2 B1–B2`: Aristotle's *"barbarians"* → Mazaeus, *epigoni*, hybrid dress, Roxane, *proskynesis* | **GREEN** | — |
| **June 2022 Q15*** | *‘Cavalry was the most important part of his army.’* `[20]` | `L1.3 B3–B5`: *sarissa* phalanx anvil, Companion wedge/*xyston*, Thessalians, *hypaspists*, Agrianes, archers, Diades' catapults | **GREEN** | — |
| **June 2023 Q16(a)–(c)** | Father; 2 sieges; 2 Persian customs adopted | Philip II; Tyre, Gaza, Aornus, Sogdian Rock, Thebes; hybrid dress/diadem/belt, Darius' seal, *proskynesis* | **GREEN** | — |
| **June 2023 Q17–18** | Passage D: Arrian 2.3 — **Gordian Knot** & Aristobulus `[5/5]` | `L2.1 B5`: Midas' ox-cart, sword-cut vs Aristobulus' wooden pole-pin | **GREEN** | — |
| **June 2023 Q19** | Main differences between **Granicus and Gaugamela** `[10]` | `L2.1 B1–B4` (river bank, mercenaries, Memnon) vs `L2.3 B1–B2` (levelled plain, chariots, elephants, reserve box, Diary) | **GREEN** | — |
| **June 2023 Q20*** | *‘Killing of Cleitus is best event for different views of Alexander.’* `[20]` | `L3.1 B4–B5`: Maracanda, Dioscuri vs Dionysus, Granicus taunt, Euripides, spear, 3-day remorse, Anaxarchus | **GREEN** | — |
| **June 2024 Q16(a)–(c)** | City died; 2 return-from-India difficulties; 2 army weapons | Babylon; Gedrosia heat/thirst/sandstorms/flash flood (`L4.1 B1–B2`); *sarissa*, *xyston*, *kopis*, *xiphos*, javelins, catapults | **GREEN** | — |
| **June 2024 Q17–18** | Source D: **Lysimachus tetradrachm** — religious beliefs & character `[5/5]` | `L1.1 B5` covers horns only; `L1.1 S3` covers full coin (`Athena`, `Nike`, `Zeus Ammon` horns) | **AMBER** | `$0.00` (already in `S3`), optional 1-clause delta TTS in `L1.1 B5` |
| **June 2024 Q19** | Significance of mass marriages at Susa `[10]` | `L4.1 B3–B4`: Stateira/Barsine, Parysatis, Drypetis, 80 companions, 10,000 soldiers, debt relief, *epigoni* backlash | **GREEN** | — |
| **June 2024 Q20*** | *‘Most important person in Alexander's life was Olympias.’* `[20]` | `L1.1 B1–B2/B4`, `L1.2 B2`, `L4.3 B2/B4`: Molossian lineage, Achilles, Dionysian snakes, exile, Antipater letters, poison accusation | **GREEN** | — |
| **June 2025 Q16(a)–(c)** | How Philip died; 2 reasons attack Persia; 2 reasons believed he was a god | Pausanias/Celtic dagger at Aegae; Xerxes revenge/debt/glory/inherited war; Siwah/Zeus Ammon + Olympias serpent/thunderbolt | **GREEN** | — |
| **June 2025 Q17–18** | Source D: **Alexander Sarcophagus** — battlefield role & accuracy `[5/5]` | `L2.2 B1` (Abdalonymus of Sidon, lion-skin helmet) + `L2.2 S2` | **GREEN** | — |
| **June 2025 Q19** | Differences: **Parmenio vs Hephaestion** `[10]` | `L2.1/L2.3/L3.1 B2` (cautious, old guard, murdered) vs `L4.2 B1–B2` (twin soul, Patroclus, *philalexandros*, backed Persian policies) | **GREEN** | — |
| **June 2025 Q20*** | *‘Ancient sources all show him in a very positive way.’* `[20]` | Tyre massacre (`8,000` dead/`30,000` enslaved), Persepolis, Philotas/Parmenio, Cleitus, Callisthenes, heavy drinking, Gedrosia, Mallian recklessness | **GREEN** | — |

- **Layer 3 Source Balance Opportunity (`$0.00` TTS):** The following **7 lessons have only 2 Layer 3 sources** (vs 3 in Persian/Cleopatra and 5 in Rome): `L1.3`, `L2.1`, `L3.1`, `L3.2`, `L3.3`, `L4.1`, `L4.2`. Adding a curated 3rd contrasting/visual witness drawer (e.g., Lysimachus/Greek hoplite vs *sarissa* plate in `L1.3`, Cleitarchus/Curtius comparative note in `L1.2`/`L4.3`, coin/landscape evidence in `L3.3`/`L4.1`) would elevate AO3 essay comparison at `$0.00` TTS.
- **Crowding Note (AMBER):** `L2.2` (`527w`: Issus artefacts + 7-month Tyre siege + Gaza + Egypt/Siwah + Alexandria/foundation cities) and `L3.3` (`520w`: Aornus + Hydaspes/Porus + Hyphasis mutiny + Mallian arrow) compress 4–5 rich events into lean `~104w` blocks.

---

## 4. Recommended Two-Track Remediation Plan *(Awaiting User Sign-Off)*

> **No files have been edited.** Below is the proposed surgical split respecting `AGENTS.md §4.3` (*zero cosmetic readability rewrites*) and Step 7 of `exam-specification-word-lock-engine/SKILL.md`.

### Track A — `$0.00` TTS Immediate High-ROI Fixes (Zero Audio Cost)
1. **Fix Period Study Q3 (`10m`) Format Alignment across `ocr_persian_empire` & `ocr_foundations_of_rome`:**
   - Rewrite **`10/12` `ocr_persian_empire` EP3** and **`11/12` `ocr_foundations_of_rome` EP3** (plus `L1.3 Q3` wording tweak) from *"evaluate how accurate/fully..."* to OCR's authentic Period Study Q3 stem: *"Using details from Passage A and your own knowledge, what can we learn about..."* `[10 marks]` (`5 AO1 + 5 AO3`).
   - Strip Depth-Study provenance/bias/date-gap commentary out of Q3 `model_answer` / `model_tiers` (affecting **`8/12` Persian** & **`2/12` Rome** Q3 models).
   - Recompile **`6/6` Period-Study Mock Paper Q3s** (`ocr_persian_empire_mock_1..3`, `ocr_foundations_of_rome_mock_1..3`) from *"explain how far..."* to *"what can we learn about..."* + re-sync R2 PDFs.
   - *(Check `data/calibration/examiner_memory_bank.json` so `audit_model_calibration.cjs` enforces `"what can we learn"` on `ocr_passage_10`.)*
2. **Enrich Depth-Study Layer 3 Drawers (`$0.00` TTS):**
   - `ocr_alexander`: Add a 3rd contrasting/contextual source drawer to the `7` 2-source lessons (`L1.3, L2.1, L3.1, L3.2, L3.3, L4.1, L4.2`) and explicitly introduce **`Cleitarchus` / Vulgate tradition** inside `L1.2` / `L4.3` source commentary.
   - `ocr_cleopatra`: Add brief `Naso` context (`Suetonius 52`, June 2022) to `L1.3 S3` and `Crete` note (`Antony 36`, June 2023) to `L2.2 S3`, plus re-surface **BM head of young Cleopatra** & **Plutarch's ~140-yr moral-bio date gap** in `Q13/Q15` tips.
   - `ocr_foundations_of_rome`: Clarify explicit **Twelve Tables rights** (June 2025 Q1c) in `L4.3 EP1`/`S1`.

### Track B — Surgical Delta Studio TTS Wave *(Smallest Possible Block Count)*
| Unit | Blocks to Edit (Exact) | Purpose | Estimated Scope |
|---|---|---|---|
| **`ocr_persian_empire`** | **`L1.3 B3`** (dedup `[3.2]`), **`L1.3 B4`** (strip leaked OCR meta-note & align possessives), **`L2.3 B3`** (add **Magi duties** — **sole RED gap!** + `"Behistun"` alias in **`L2.3 B5`**), optional **`L4.1 B1`** (Demaratus at Darius' court) + 3 `<95w` pads (`L1.2 B4`, `L1.3 B2`, `L2.2 B4`) | Fix 2 live text bugs + close 1 RED gap + top-band exam nuances | **4–8 blocks** delta TTS + 6-surface freshness closeout |
| **`ocr_foundations_of_rome`** *(optional)* | **`L2.1 B1–B2`** (fix `"Tarquin's"` typo & deduplicate), **`L3.2 B1` & `L3.3 B1`** (naturalise robotic 23–24w spec pastes), **`L4.3 B5`** (explicit Twelve Tables rights + `L2.3 B5` Polybius 3.22 link) | Polish awkward pasted prose + June 2025 Q1c clarity | **5–6 blocks** delta TTS (zero RED gaps) |
| **`ocr_cleopatra`** *(optional)* | **`L2.1 B5`** (`"Visually"` → `"visually"`), **`L2.2 B5`** (syntax polish), **`L1.1 B3` or `L2.1 B2`** (name **BM young-woman head** + **Plutarch ~140-yr moral bio**), **`L3.3 B4` & `L4.1 B4`** (`93w` `<95w` pads) | Fix typo + put BM head & Plutarch AO3 bias inside voiced prose | **4–5 blocks** delta TTS (zero RED gaps) |
| **`ocr_alexander`** *(optional)* | **`L1.1 B5`** (add `Athena`/`Nike` reverse of Lysimachus coin) | Minor June 2024 Q17/18 prose boost | **1 block** delta TTS (zero RED gaps) |

*Every Track B edit must follow the **5-Gate Pre-TTS Order** (`audit_gcse_spec_word_lock --strict`, `audit_exam_question_spec_lock --strict`, `audit_model_calibration --strict`, `audit_donow_grounding`, `audit_readability --strict`) and close with the **6-Surface Freshness Closeout** (`verify_unit_freshness.cjs` + R2 audio/PDF syncs).*

---

*Audit completed strictly read-only. Zero curriculum, audio, PDF, or script files modified.*

---

## 5. Remediation Log *(Completed & Verified — 24 Dec 2026)*

> **Status:** ✅ **ALL Track A (`$0.00` TTS) & Track B (Delta Studio TTS) remediations completed, recompiled, synced to Cloudflare R2, and verified `100% FRESH`.** Backups preserved in `temp_backups/ocr_audit_20261224/`. No unrelated concurrent files touched; awaiting user sign-off before staging/committing/pushing.

### Track A — `$0.00` TTS Exam-Format & Layer 3 Fixes
- **Period-Study Q3 (`10m` = `5 AO1 + 5 AO3`) Stem & Model Realignment:**
  - `data/ocr_persian_empire.json`: Rewrote all `10/12` mismatched Q3 stems/models (`L1.1–L1.3, L2.3, L3.1–L4.3`) to *"Using details from Passage A and your own knowledge, what can we learn about..."*, padded all `10` `tier_3m` models (`56–66w`), stripped provenance critique, and replaced `2` occurrences of `"neutralizing"` → `"neutralising"` (`L9`). Appended Herodotus Massagetae note to `L1.3 Q4` `examiner_tip`.
  - `data/ocr_foundations_of_rome.json`: Rewrote all `12/12` Q3 stems/models to *"Using details from Passage A and your own knowledge, what can we learn about..."*, padded `8` `tier_3m` models (`59–62w`), and enriched `L4.3 EP1`/`S1` with the 4 concrete Twelve Tables plebeian rights (June 2025 Q1c).
  - `scripts/components/ocr_period_mocks_data.cjs`: Updated all `6/6` Period-Study mock Q3s (`PERSIA_MOCKS[0..2].q3`, `ROME_MOCKS[0..2].q3`) and recompiled all `12/12` OCR Question Papers (`8p` each) + `12/12` Mark Schemes.
- **Depth-Study Layer 3 Enrichment (`$0.00` TTS):**
  - `data/ocr_alexander.json`: Added `7` text-only `Source C` drawers (`L1.3, L2.1, L3.1, L3.2, L3.3, L4.1, L4.2`) plus explicit `Cleitarchus` / Vulgate tradition context (`L1.2 S1`, `L4.3 S1`, `L4.3 EP5`).
  - `data/ocr_cleopatra.json`: Added `Naso` context (`L1.3 S3`), `Crete` note (`L2.2 S3`), British Museum young-woman portrait head tip (`L1.1 Q13`), and Plutarch ~140-yr Greek moral-biography tips (`L3.2 Q13`, `L4.2 Q15`).

### Track B — Delta Studio TTS (`25` Total Clip Syntheses, `0` Failures)
- **`ocr_persian_empire`** (`9` initial batch @ 50% off + `3` readability sentence-split realtime updates; `L6.3 P2` unbolded at `$0.00` TTS): Fixed duplicate sentences (`L1.3 B3`), stripped leaked OCR meta-note (`L1.3 B4`), padded `<95w` blocks (`L1.2 B4`, `L1.3 B2`, `L2.2 B4`), closed **sole RED gap — Magi duties** (`L2.3 B3`), added `Behistun` alias (`L2.3 B5`), added Hdt 3.159 walls/3,000 nobles (`L3.1 B1`), and added Demaratus-at-Darius (`L4.1 B1`).
- **`ocr_foundations_of_rome`** (`6` batch @ 50% off; bold-span trimming `$0.00` TTS): Fixed `"Tarquin's"` typo & de-duplicated 9-grams (`L2.1 B1–B2`), added Polybius’ 509 BC Carthage treaty (`L2.3 B5`), smoothed robotic spec pastes while retaining verbatim word-lock (`L3.2 B1`, `L3.3 B1`), and stated the 4 Twelve Tables plebeian rights explicitly (`L4.3 B5`).
- **`ocr_cleopatra`** (`5` batch @ 50% off + `1` readability sentence-split realtime update): Added BM young-woman portrait head & Plutarch ~140-yr moral bio (`L1.1 B3`), fixed `"son Visually"` (`L2.1 B5`), smoothed Donations syntax (`L2.2 B5`), and padded `<95w` blocks (`L3.3 B4`, `L4.1 B4`).
- **`ocr_alexander`** (`1` realtime clip): Added Zeus Ammon ram’s horns & Athena holding Victory reverse of Lysimachus’ silver tetradrachm (`L1.1 B5`).

### Co-Adaptation, Gates & Build Verification
- **Co-Adaptation:** Updated `workbook_stages`, `causal_domino_spine`, `visual_story_sheet`, and `concept_widget` `prose_hash` values + targeted organiser nodes; refreshed all `240` `public/data/stage_answers/ocr_*.json` hashes & `8` key bullets; added `+10` mastery pills to `data/mindmaps/ocr_*.json` (mirrored to `public/data/mindmaps/`).
- **Pre-TTS & Post-Sync Gates (All 4 OCR Units):** `0` KT Narrative/Infographic/Mind-Map gaps · `0` off-spec exam stems · **`240/240` calibration pass** · `0` readability violations · `240/240` answerability stages pass · `100%` Do Now narrative-grounded · `0` Spotlight issues · `sync_unit.cjs` exited `0` on all 4 units.
- **Print & Mock Compilation:** `generate_ocr_mock_papers.cjs` (`12` papers + `12` MS) · `render_ocr_28page_master_textbooks.cjs` (`4 × 28/28p`, `0px` overflow, verbatim `60/60`) · `render_ocr_workbooks.cjs all` (`16 × 12/12p` KT booklets + `4 × 48/48p` Master Workbooks, `0px` overflow). *(Minor pre-existing visual note: Rome cover `KT 3.2` lacks an italic subtitle and Persia cover header wraps `559–` / `465 BC`; Rome `textbook.html` `[12.5]` reflects bolding from before the `$0.00` bold-trim pass — re-render anytime if desired.)*
- **Freshness, R2, Security & Build:**
  - `verify_unit_freshness.cjs` (all 4 OCR units): **`100% FRESH`**
  - `npm run sync:audio:r2`: **`27 uploaded, 1,588 skipped, 0 failed`** (`0.7s`)
  - `npm run sync:pdfs:r2`: **`121 uploaded, 534 skipped, 0 failed`** (`4.2s`)
  - `verify_sanitization.cjs`: **`20,111 files inspected, 0 issues`**
  - `npm run audit:security` & `npm run audit:privacy`: **`100% PASS`**
  - `npm run build`: **Passed (`17.00s`, `13,538` files, `0 >= 25 MiB`)**

---

## 6. Phase 2 Optional Narrative & Stem Polish (30 Dec 2026)

> **Status:** ✅ **COMPLETE & R2-LIVE** — Executed cleanly inside isolated worktree `C:\Projects\historystep-ocr-j198-polish` (branch `worktree/ocr-j198-polish`; zero collisions with concurrent `main` KDP edits or sibling board worktrees).

### Delta Studio TTS (`12` Exact Clips · `10` Batch 50%-Off + `2` Realtime · `0` Failures)
- **`ocr_persian_empire` (`4` batch @ 50% off):** Raised all 4 borderline `<95w` blocks above floor (`L1.B2`: `94w → 98w`, `L3.B1`: `94w → 99w`, `L3.B5`: `93w → 103w`, `L9.B3`: `93w → 100w`; `lesson_1_1_b2` 223 KB, `lesson_1_3_b1` 217 KB, `lesson_1_3_b5` 219 KB, `lesson_3_3_b3` 196 KB).
- **`ocr_cleopatra` (`1` realtime):** Raised lone `<95w` block (`L5.B3`: `94w → 101w`; `lesson_2_2_b3` 246 KB).
- **`ocr_foundations_of_rome` (`6` batch @ 50% off):** Smoothed syllabus-paste echoes, removed `"exam boundary"` meta-phrase, kept 100% KT verbatim spec word-lock (incl. `"for this era"` / `"in this time"` & `"Ancus Marcius"`), trimmed blocks `<= 115w`, and converted to curly apostrophes (`L1.B3`: `122w → 100w`, `L3.B2`: `119w → 110w`, `L3.B4`: `116w → 105w`, `L3.B5`: `118w → 109w`, `L9.B4`: `111w → 109w`, `L12.B4`: `122w → 110w`; `lesson_1_1_b3` 233 KB, `lesson_1_3_b2` 216 KB, `lesson_1_3_b4` 216 KB, `lesson_1_3_b5` 211 KB, `lesson_3_3_b4` 242 KB, `lesson_4_3_b4` 256 KB).
- **`ocr_alexander` (`1` realtime):** Voiced `Cleitarchus` and the `Vulgate` tradition inside `L12.B4` (`110w → 115w`; `lesson_4_3_b4` 238 KB).

### `$0.00` TTS Hygiene & Co-Adaptation
- **`ocr_cleopatra` `--stem-strict` fixes:** Removed `"so strongly"` (`L4` Q14 `cleo_l4_q14`) and `"such strong"` (`L6` Q14 `cleo_l6_q14`); replaced off-topic Actium figures boilerplate on `10/12` Q14 `examiner_tip` fields (`L1–L9`, `L12`; kept on `L10–L11`).
- **`ocr_foundations_of_rome` apostrophe normalisation:** Converted all remaining `24` straight-apostrophe blocks (`L1–L7`) to curly `‘`/`’` (`0` straight apostrophes across all 60 blocks) and refreshed their `24` SHA-256 hashes in `audio_hashes.json` at `$0.00` TTS (pre-TTS dry-run confirmed exact `12` delta clips).
- **`ocr_alexander` Mind Map:** Added Ring 5 mastery pill `kt4_3_s2_c1_t3` (*Cleitarchus & Vulgate poison drama*) at `lessonIndex: 11, stageIndex: 3` in `data/` & `public/data/`.
- **Co-Adaptation:** Updated `concept_widget` cards (`Rome L1.B3`, `Alex L12.B4`) & re-stamped all affected `prose_hash` values (incl. `ocr_cleopatra L5.S4` `post_stage_5` → `42a8b4be553f`), `visual_story_sheet` `paired_prose_hash` values, `sync_stage_questions.cjs`, and `sync_unit.cjs --skip-pdfs` across all 4 units (`timings=72`, `hashes=60` preserved per unit).

### Print Recompiles, Visual QA, R2 & Final Gates
- **Structural & 5-Gate Pre-TTS Suite (4/4 OCR Units):** `0` `<95w` blocks across `240` blocks · `0` cross-block 9-gram overlaps in Rome · `0` straight apostrophes · `0` `"exam boundary"` meta-phrases · `Cleitarchus`/`Vulgate` live in Alexander NB · `0` Narrative/Infographic/Mind-Map KT gaps (`231` clauses) · **`0` `--stem-strict` warnings** · `240/240` calibration pass · `0` readability violations · `0` hygiene errors/warnings · `240/240` stage answerability pass · `48/48` Do Now grounded · `0` Spotlight issues.
- **Print & Visual QA:** `render_ocr_28page_master_textbooks.cjs all` (`4 × 28/28p`, `0px` overflow, verbatim `60/60`) · `render_ocr_workbooks.cjs ocr_cleopatra` (`KT1–KT4` `12/12p` + `48/48p` Master, `0px` overflow) · `check_overflows.cjs --strict` (`0` overflows, `0` pages `>150px` dead space across all 4 units) · 5 rendered PNG pages inspected (`persia_l1_tb`, `rome_l12_tb`, `alex_l12_tb`, `cleo_l5_tb`, `cleo_kt2_q14_wb`).
- **Freshness & R2 Live Sync:** `verify_unit_freshness.cjs` **`100% FRESH`** across all 4 OCR units · `npm run sync:audio:r2` (`100 uploaded, 796 skipped, 0 failed`, `1.6s`) · `npm run sync:pdfs:r2` (`16 uploaded, 6 skipped, 0 failed`, `1.9s`).
