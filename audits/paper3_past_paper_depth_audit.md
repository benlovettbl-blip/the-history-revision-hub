# Pearson Edexcel GCSE (9–1) History (`1HI0`) Paper 3 — Past-Paper & Specification Depth Audit

> **Audit Scope:** Strictly **READ-ONLY** Phase 1 diagnostic across all 4 live Paper 3 (Modern Depth Study) units on HistoryStep — `weimar_nazi_germany` (Option 31), `usa` (Option 33), `russia_soviet_union` (Option 30), and `maos_china` (Option 32).
> **Method:** Aligned to **Step 7 (Real Past-Paper Stimulus Stress Test & Surgical Remediation Protocol)** in `.agents/skills/exam-specification-word-lock-engine/SKILL.md` and `.agents/AGENTS.md` §4.3.
> **Date:** 23 December 2026 | **Curriculum files modified:** `0` | **Paid TTS calls:** `0` | **Git commits/pushes:** `0`
> **Verification honesty note:** Where exact verbatim question wording and stimulus bullets were retrieved from public Pearson Edexcel, PMT, MathsGenie, MME Revise, Save My Exams, or Revisely records, they are quoted directly. Where a live paper series was restricted/unindexed online (particularly several 2021–2025 Option 30/32 sub-questions), the audit marks it explicitly as *theme-only / unverified verbatim* rather than inventing wording.

---

## 1. Executive Dashboard — All 4 Paper 3 Units Ranked

*(Ranked from highest remediation priority to most exam-ready based on real past-paper readiness, thin-block density, and spec/format alignment.)*

| Rank | Unit (Option) | Status | Lessons / Blocks / Words | Avg w/blk (Min–Max) | `<95w` (`<85w`) | Spec Lock / Q Lock / Calib | Copy-Paste / Hygiene Flags | **RED** | **AMBER** | Primary Fix Track |
|---:|---|---|---|---|---:|---|---|---:|---:|---|
| 1 | **`maos_china`** (`1HI0/32`) | **AMBER-HIGH** | 16 / 80 / 7,310w | **91.4w** (79–107w) | **63** (5) | `0` / `0` / `48/48` | 0 dupes; 0 `**`; **100% FRESH** | **1** | **11** | **Delta Studio TTS** (L15 health/June 26 Directive + L1/L7/L11/L12/L16 thinness) + `$0.00` exam/mock suites |
| 2 | **`russia_soviet_union`** (`1HI0/30`) | **AMBER-HIGH** | 16 / 80 / 7,486w | **93.6w** (69–123w) | **46** (17) | `0` / `0` / `48/48` | 0 dupes; 0 `**`; 4 local PDFs R2-only | **0** | **12** | **Delta Studio TTS** (L13/L15/L16 thinness + L10 economic-problems bullet) + `$0.00` Section B suites |
| 3 | **`weimar_nazi_germany`** (`1HI0/31`) | **AMBER** | 16 / 80 / 8,054w | **100.7w** (88–116w) | **12** (0) | `0` / `0` / `72/72` | 0 dupes; **306 raw `**`**, **16/16 stale `public/units` drift**, **16/16 stimulus≠source**, **Issue 6 Erratum KT3.2→3.3** | **0** | **8** | **`$0.00` structural sync first** (`sync_unit.cjs` + Erratum + stimulus alignment) + targeted Delta TTS (L14/L15/L16/L2) |
| 4 | **`usa`** (`1HI0/33`) | **AMBER (Strongest Prose)** | 16 / 80 / 9,118w | **114.0w** (99–127w) | **0** (0) | `0` / `0` / `69/69` | 0 dupes; **263 raw `**`**, **12/16 stimulus≠source**, 12 lang warnings (`116–125w`), 5 local PDFs R2-only | **1** | **5** | **1 Surgical Delta TTS** (`L6.3` **Freedom Summer 1964** + minor `L9/L12/L13` details) + `$0.00` stimulus/mock cleanup |

### Key Takeaway
Every single Paper 3 unit passes **100%** of automated keyword and calibration gates (`audit_gcse_spec_word_lock.cjs --strict`, `audit_exam_question_spec_lock.cjs --strict`, `audit_model_calibration.cjs --strict`, `audit_readability.cjs --strict`) with **zero copy-paste glitches and zero duplicate sentences** across all 320 narrative blocks. **Yet automated word-lock did NOT catch:**
1. **`usa` `L6.3` (RED):** *Freedom Summer (1964)* — a real **June 2023 Q3a** enquiry — is squeezed to **one 19-word sentence** with zero names (Chaney, Goodman, Schwerner), no Freedom Schools, no MFDP / Fannie Lou Hamer, and no voter statistics.
2. **`maos_china` `L15.4–15.5` (RED/AMBER-HIGH):** *Healthcare reform & barefoot doctors* — the real **June 2024 16-mark** paper — omits the **`June 26 Directive` (1965)** from narrative prose (it sits only in Source A!), omits urban-vs-rural doctor ratios / health-budget share, and omits the **Cooperative Medical Scheme (CMS)** across an `85w`/`90w` pair.
3. **Systemic thinning in `maos_china` (63/80 blocks `< 95w`) and `russia_soviet_union` (46/80 blocks `< 95w`, 17 `< 85w`, floor `69w`):** Both units average `~100–113` words **less per lesson** than `usa` (`569.9w/lsn`), leaving real past-paper 12m/16m topics (e.g., Russia *workers in towns 1928–41*, *collectivisation*, *women & ethnic minorities*; Mao *barefoot doctors*, *GLF*, *Red Guards*, *women*) light on top-band statistical/causal depth.
4. **`weimar_nazi_germany` structural & erratum issues (`$0.00` TTS):** `public/units/weimar_nazi_germany/data.json` has drifted from `data/weimar_nazi_germany.json` on **all 16 lessons**; **Issue 6 Erratum (June 2026)** moved Concordat & Reich Church from **KT 3.2 → KT 3.3** (applied in spec JSON, **not** yet in lesson titles/organisation); and **16/16** `exam_practice.stimulus` items diverge from `lesson.sources`.

---

## 2. Recent Pearson Edexcel `1HI0` Paper 3 Format & Specification Changes (2024–2026)

Verified directly from official Pearson Edexcel communications during this audit:

| Change | Effective Series | Impact on HistoryStep |
|---|---|---|
| **Paper 3 exam duration increased:** `1h 20m` → **`1h 30m` (+10 minutes)** | **June 2025** onward | Spec JSONs already show `"duration_minutes": 90` across all 4 options (`52` marks total unchanged; Q1 `4m`, Q2 `12m`, Q3a `8m`, Q3b `4m`, Q3c `4m`, Q3d `16+4m SPaG`). |
| **Q2 (`12m` "Explain why...") dual choice (`Q2a` or `Q2b`)** | **June 2025** onward | **Check HistoryStep mock papers (`$0.00` TTS):** Students from June 2025 onward get a choice of two 12-mark causation prompts (e.g., Weimar June 2025 offered hyperinflation vs 1929–32 Nazi rise). Verify existing mock papers and teacher guidance reflect `Q2a/Q2b` option choice. *(Note: Confirm against final June 2025 Pearson QP before updating template if any option retains single Q2.)* |
| **Level 2 "stimulus cap" removed** | **Summer 2024** onward | Mark-scheme update for `12m`/`16m` essays: candidates using only stimulus points are no longer hard-capped in Level 2 (`$0.00` TTS — review examiner tips / calibration notes). |
| **Option 31 (`weimar_nazi_germany`) Issue 6 Specification Erratum** (`gcse-history-specification-issue-6-germany-erratum.pdf`, 15 Aug 2024) | **June 2026** first assessment | **KT 3.2 → KT 3.3 move:** Bullet *"Nazi attempts to control the Catholic and Protestant Churches: the Concordat and the Reich Church."* **Spec JSON updated** (`paper3_31_weimar_nazi_germany.json`), **but** `data/weimar_nazi_germany.json` still places Concordat & Reich Church inside **Lesson 10 (`KT 3.2: The Police State and Religion, 1933–1939`)**! |
| **Note on Paper 2 / Paper 1 changes (for cross-paper context only):** | June 2025 / rotating | Paper 2 split Consequences `Q1a/Q1b` (`4m + 4m`) and Paper 1 rotating Historic Environment do **not** alter Paper 3's `Q1/Q2/Q3a–d` structure. |

---

## 3. Automated Read-Only Audit Baseline (All 4 Units)

| Check | `weimar_nazi_germany` (31) | `usa` (33) | `russia_soviet_union` (30) | `maos_china` (32) |
|---|---|---|---|---|
| `spec_unit_registry.json` | Registered (`paper3_31_weimar_nazi_germany.json`, 137 clauses) | Registered (`paper3_33_usa_conflict_home_abroad.json`, 121 clauses) | Registered (`paper3_30_russia_soviet_union.json`, 125 clauses) | Registered (`paper3_32_maos_china.json`, 124 clauses) |
| `audit_gcse_spec_word_lock.cjs --strict` | ✅ `0` KT gaps (`0` infographic) | ✅ `0` KT gaps (`0` infographic) | ✅ `0` KT gaps (`0` infographic) | ✅ `0` KT gaps (`0` infographic) |
| `audit_exam_question_spec_lock.cjs --strict` | ✅ `0` off-spec stems | ✅ `0` off-spec stems | ✅ `0` off-spec stems | ✅ `0` off-spec stems |
| `audit_model_calibration.cjs --strict` | ✅ `72/72` pass | ✅ `69/69` pass | ✅ `48/48` pass | ✅ `48/48` pass |
| `audit_readability.cjs --strict` | ✅ `0` fails (`FK 14.5`, `ProseFK 13.8`, `3+syl 12.9%`) | ✅ `0` fails (`FK 17.1`, `ProseFK 16.3`, `3+syl 18.4%`; **12 lang warns**: 11 blks `116–125w` + L6.1 *"scant"*; 12 oral-rhythm) | ✅ `0` fails (`FK 16.5`, `ProseFK 15.6`, `3+syl 20.2%`; **1 lang warn**: L6.1 `123w`; 9 oral-rhythm) | ✅ `0` fails (`FK 17.2`, `ProseFK 16.7`, `3+syl 19.2%`; 0 lang warns; 2 oral-rhythm) |
| `verify_unit_freshness.cjs` | ❌ **6 issues** (`data/` ≠ `public/units/.../data.json` on **all 16 lessons** + 5 local PDFs missing, though present in R2 manifest) | ⚠️ 5 local PDFs missing (all present in R2 manifest) | ⚠️ 4 local KT PDFs missing (all present in R2 manifest) | ✅ **100% FRESH** |
| Duplicate sentences / intra-block dupes | `0` / `0` | `0` / `0` | `0` / `0` | `0` / `0` |
| Repeated 7-grams across blocks | `1` *(legit entity: "the national socialist german workers party nsdap" in L5.B3 & L5.B5)* | `0` | `0` | `0` |
| Raw Markdown `**...**` inside HTML `<p>` | **306 spans** | **263 spans** | `0` (`<strong>`) | `0` (`<strong>`) |
| `para-ref` `[X.Y]` blocks | `80/80` | `80/80` | `80/80` | `80/80` |
| Legacy `exam_practice.stimulus` ≠ `lesson.sources[0]` | **16/16** | **12/16** | `0/16` | `0/16` |
| Lesson `exam_practice` / `sources` / `mock_exams` | `72` Qs (8 Sec-B suites) / `80` / `3` mocks | `69` Qs (7 Sec-B suites) / `80` / `13` mocks | `48` Qs (4 Sec-B suites) / `80` / `4` mocks (+ `4 section_b_suites`) | `48` Qs (4 Sec-B suites) / `80` / `4` mocks (+ `4 section_b_suites`) |
| Root `key_individuals` dossiers | `53` *(incl. Jewish/persecuted & 3 historians; 2 non-person system cards)* | `21` *(strong Black/female + Ho Chi Minh/Giap; no Fannie Lou Hamer/Ella Baker)* | `14` *(leader-heavy; 2 women/cultural, 0 peasant/ethnic-minority individual)* | `14` *(6/14 women or dissidents)* |

> **R2 PDF note:** All missing local textbook PDFs reported by `verify_unit_freshness.cjs` for `weimar_nazi_germany` (5), `usa` (5), and `russia_soviet_union` (4) **are confirmed present** in `data/r2_pdfs_sync_manifest.json`. Only Weimar's `data/` ↔ `public/units/weimar_nazi_germany/data.json` drift is a real sync staleness defect (`L1–L16` `narrative_blocks`; `L2–L8, L10–L16` `exam_practice`; `L4, L5, L8, L11, L12, L13, L15, L16` `workbook_stages` + `causal_domino_spine`).

---

## 4. Unit-by-Unit Past-Paper & Stimulus Stress Test

---

### 4.1 `weimar_nazi_germany` — Option 31: Weimar and Nazi Germany, 1918–39 (`1HI0/31`)

**Stats:** 16 lessons | 80 blocks | **8,054 words** (avg **100.7w/blk**, **503.4w/lsn**, min `88w`, max `116w`) | **12 blocks `< 95w`** (`0` `< 85w`)
**Thin Blocks (`< 95w`):** `L7.1` (94w), `L7.5` (90w), `L10.2` (94w), `L11.4` (94w), `L12.2` (88w), `L14.1` (93w), `L14.3` (90w), `L14.5` (90w), `L16.2` (94w), `L16.3` (89w), `L16.4` (93w), `L16.5` (94w).

#### Real 2018–2025 Past-Paper Stress Test Matrix (`1HI0/31`)

| Series | Q | Verified Question / Focus & Stimulus Bullets | Mapped Block(s) | Rating | Exact Finding & Gap Analysis | Fix Track |
|---|---|---|---|---|---|---|
| **June 2018** | Q1 (4m) | *"Give two things you can infer from Source A about the success of the Berlin Olympic Games in 1936."* (Shirer Berlin Diary) | `L11.4` (94w) | **GREEN** | Covers 100,000-seat stadium, photo-finish/TV, hidden anti-Jewish signs, 33 gold medals, **Jesse Owens** (4 golds). Slightly under 95w (`94w`), fully answerable. | None needed (optional +10w polish) |
| **June 2018** | Q2 (12m) | *Reduction of unemployment in Nazi Germany, 1933–39* *(theme verified; typical bullets: Labour Service / autobahns — exact 2018 bullets unverified verbatim)* | `L15.2` (107w), `L15.3` (100w) | **GREEN** | Strong coverage: `RAD` (forced July 1935, 6m), `3,500 km` autobahns, conscription (March 1935, 100k→1.4m), arms budget (`1.9bn→26bn`), invisible unemployment (Jews, women, RAD, part-timers, camps). | Optional `$0.00`: add **New Plan (Schacht, 1934)** in `mock_exams`/notes |
| **June 2018** | Q3a–d | *Challenges to Weimar democracy, 1919–23* (`Int 1`: M. Rathbone — Left/Right refused to accept Republic) | `L2.1–2.5` (98–110w) | **AMBER** | Solid on Spartacists, Versailles, Kapp, 350 assassinations, Ruhr, hyperinflation. **Minor stimulus gaps:** `L2.2` omits named lost territories (**Polish Corridor, Posen, West Prussia, Danzig, Upper Silesia, Saar**) and naval limits (`6` battleships, `15,000` sailors, `0` subs). | **AMBER — `$0.00`** via `L2` Layer 3 / `mock_exams` OR light Delta TTS on `L2.2` |
| **June 2019** | Q1 (4m) | *"Give two things you can infer from Source A about the early development of the Nazi Party."* (Ernst Röhm memoirs, 1928) | `L5.1–5.5` (98–109w) | **GREEN** | Rich detail on DAP, Drexler, 25-Point Programme, NSDAP rebranding, *Völkischer Beobachter*, Führerprinzip, SA (Röhm, 50,000 by 1923). | None |
| **June 2019** | Q2 (12m) | *Nazi police state / control 1933–39* *(theme verified from SaveMyExams; exact 2019 bullets: SS, concentration camps — unverified verbatim)* | `L10.1–10.3` (94–103w) | **GREEN** | Strong on Himmler/SS (240k by 1939), Heydrich/SD, Dachau, Gestapo (30k agents + informers, protective custody), NS League for Maintenance of Law, People's Court, Otto Thierack. | None |
| **June 2019** | Q3a–d | *"How useful are Sources B and C for an enquiry into the role of women in Nazi Germany in the years 1933–39?"* / *Success of Nazi policies towards women* | `L13.1–13.5` (99–108w) | **AMBER** | Strong on `Kinder, Küche, Kirche`, Scholtz-Klink, Marriage Loans, Mother's Cross, *Lebensborn*, sterilisation (400k), Four-Year Plan reversal (`11.6m→14.6m`). **Missing:** German aliases **Deutsches Frauenwerk / NS-Frauenschaft**, exact 1933 Law for the Reduction of Unemployment name, and concrete **Lebensborn/birth-rate caveat** (births peaked below 1900 levels). | **AMBER — `$0.00`** (`mock_exams` / `L13` source commentary) |
| **Nov 2020** | Q1 (4m) | *Kristallnacht* *(theme confirmed; exact verbatim prompt unverified)* | `L16.4` (93w), `L16.5` (94w) | **AMBER** | `L16.4–16.5` are both `< 95w` (`93w`, `94w`). Covers Grynszpan, Goebbels, Heydrich, 7,500 shops, 1,000+ synagogues, 91 dead, 30,000 arrested, 1bn mark fine, Aryanisation, 250k emigrated. **Missing:** 1938 **`Israel`/`Sarah`** name decrees & red **`J`** passports (useful for persecution escalation). | **AMBER — Delta TTS** optional during KT4 polish |
| **Nov 2020** | Q2 (12m) | *Economic recovery, 1924–29 (Dawes Plan, American loans)* *(verified theme)* | `L3.1–3.2` (100–105w) | **GREEN** | Covers Stresemann, Rentenmark/Reichsmark, Dawes Plan (1924, 1bn marks/yr, 800m gold marks loan, $3bn US loans), Young Plan (1929, £6.6bn→£2bn). | None |
| **Nov 2021** | Q1 (4m) | *1934 Düsseldorf trade union official account* *(exact Q1 prompt unverified verbatim)* | `L15.1` (98w), `L12.2` (88w) | **AMBER** | `L15.1` covers 2 May 1933 union ban, Robert Ley, DAF. `L12.2` (*Left-Wing Underground*) is **`88w`** — shortest block in the entire unit! | **AMBER — Delta TTS** optional |
| **Nov 2021** | Q2 (12m) | *"Explain why the Weimar Republic was unpopular in the years 1919–23."* **Bullets:** `reparations`; `the new Constitution`. | `L1.5` (101w), `L2.2` (110w), `L2.5` (105w) | **AMBER** | Covers `PR`, `Article 48`, 7-year President, Versailles £6.6bn, hyperinflation. **Missing from `L1.5`:** **`Reichsrat`**, **4-year Reichstag term**, and presidential power to **appoint/dismiss the Chancellor**. | **AMBER — `$0.00`** via `exam_practice` / `mock_exams` (or light Delta TTS on `L1.5`) |
| **June 2022** | Q1 (4m) | *"Give two things you can infer from Source A about the Hitler Youth."* (photo/equipment) | `L14.1` (93w), `L14.2` (102w), `L14.3` (90w) | **AMBER** | **3/5 blocks in `L14` are `< 95w`** (`93w`, `90w`, `90w`). Covers Schirach, 8m rank, *Jungvolk*, *BDM*, 1936/1939 laws, curriculum. **Missing:** `Pimpf` / `Jungmädelbund` names, **`Adolf Hitler Schools` / `Order Castles`** (only `Napolas` named), explicit word **`eugenics`** (says *racial biology*). | **AMBER — Delta TTS** (recommended if refreshing Weimar KT4) |
| **June 2022** | Q2 (12m) | *"Explain why the use of propaganda helped the Nazis to control the attitudes of the German people in the years 1933–39."* **Bullets:** `newspapers`; `Nazi rallies`. | `L11.1–11.3` (97–100w) | **GREEN** | Covers Goebbels, Reich Chamber of Culture (7 branches), press headline orders, *Volksempfänger* (70%), Nuremberg Rallies, Speer's Cathedral of Light, Riefenstahl. | None |
| **June 2022** | Q3a–d | *Why Hitler became Chancellor in 1933* | `L8.1–8.5` (100–105w) | **GREEN** | Very strong: May 1932 Papen, July/Nov 1932 elections (230→196 seats), Schleicher, Strasser split, Schröder villa (4 Jan 1933), 3/11 Nazis, Hindenburg, Schacht/bankers. **Minor gap:** `April 1932` presidential runoff exact percentage (`37% vs 53%`) absent from `L7.5`/`L8.1`. | Optional `$0.00` note |
| **June 2023** | Q1 (4m) | *"Give two things you can infer from Source A about education in Nazi Germany."* | `L14.4–14.5` (101w, 90w) | **GREEN** | Covers Civil Service Law, NSLB (97%), summer camps, Bernhard Rust, sport 15%, history/maths/racial biology, Napolas. (`L14.5` is 90w — tight but answerable.) | See June 2022 AMBER |
| **June 2023** | Q2 (12m) | *"Explain why the Nazi Party was reorganised in the years 1924–28."* **Bullets:** `elections`; `the Bamberg Conference`. | `L6.4` (110w), `L6.5` (97w) | **GREEN** | Directly names Bamberg Conference (Feb 1926), Strasser, Goebbels, SS, 35 `Gauleiter` districts, Brown House, legal vote-winning, May 1928 (`2.6%`, `12` seats). | None |
| **June 2023** | Q3a–d | *Cultural changes in the Weimar Republic in the years 1924–29* (Q3c verified verbatim!) | `L4.3–4.5` (98–99w) | **AMBER** | Good on Bauhaus, Gropius, Otto Dix, George Grosz, UFA, Fritz Lang (*Metropolis*), *Caligari*, *Cultural Bolshevism*. **Missing:** **`cabaret`/`jazz`** depth & specific **literature** (e.g., *All Quiet on the Western Front*, Brecht), and `L4` has **no** Section B cultural suite (its Q3a–d tests **women** only!). | **AMBER — `$0.00`** (`mock_exams` cultural Q3a–d suite!) |
| **June 2024** | Q1 (4m) | *How Hitler increased support for the Nazi Party in the early 1920s* | `L5.1–5.5` (98–109w) | **GREEN** | Thoroughly covered. | None |
| **June 2024** | Q2 (12m) | *"Explain why the Weimar Republic faced challenges from the Right in the years 1919–23."* **Bullets:** `Treaty of Versailles`; `'stab in the back' theory`. | `L2.2–2.4` (100–110w) | **GREEN** | Strong on Versailles, *Dolchstoss*, Kapp Putsch, Organisation Consul, Erzberger/Rathenau, judicial bias. | None |
| **June 2024** | Q3a–d | *Nazi methods of controlling the German people in the years 1933–39* | `L10` + `L11` + `L12` | **GREEN** | Strong across terror (SS/SD/Gestapo/courts) + propaganda (Goebbels/radio/rallies/Olympics) + conformity/resistance. | **Fix Issue 6 Erratum** (below) |
| **June 2025** | Q2 (12m) | *Options reported:* **Hyperinflation (1923)** / **Rise of Nazi Party (1929–32)** *(dual-choice format; exact bullets partially unverified verbatim — Wall Street Crash, Hitler's speeches cited)* | `L2.5` (105w), `L7.1–7.5` (90–102w) | **AMBER** | `L7.1` (`94w`) and `L7.5` (`90w`) are `< 95w`. Strong on unemployment (`1.3m→6m`), Brüning, KPD, Goebbels, SA, Thyssen. **Missing:** **Ernst Thälmann** (KPD leader) in prose (`L7.3`), though he has a `key_individuals` dossier! | **AMBER — `$0.00`** dossier already exists / light Delta TTS if desired |
| **June 2025** | Q3a–d | *People's living standards in Nazi Germany in the years 1933–39* | `L15.1–15.5` (97–113w) | **AMBER** | Good on DAF, wage freeze, RAD, autobahns, KdF, *Beauty of Labour*, Volkswagen scam (336k savers), Four-Year Plan, `43→49h` week. **Missing top-band evaluative stats:** **real wages vs 1928**, **food/meat price inflation**, and **actual KdF cruise take-up** (`~130k` cruises vs millions of workers), plus **no** mention of Schacht's **New Plan (1934)**. | **AMBER — `$0.00`** (`mock_exams` + Q3d model answer) OR high-value Delta TTS on `L15.4–15.5` |

#### Weimar Structural & Hygiene Findings (`$0.00` TTS — Fix First!)
1. **Stale mirror drift (FRESHNESS FAIL):** `data/weimar_nazi_germany.json` ≠ `public/units/weimar_nazi_germany/data.json` on **all 16 lessons** (`narrative_blocks` on L1–L16; `exam_practice` on L2–L8, L10–L16; `workbook_stages`/`causal_domino_spine` on L4, L5, L8, L11, L12, L13, L15, L16).
2. **Issue 6 Erratum (June 2026) KT misalignment:** `L10` is still titled `KT 3.2: The Police State and Religion, 1933–1939` with Concordat & Reich Church in `L10.4–10.5`, even though `paper3_31_weimar_nazi_germany.json` correctly places them in **KT 3.3**.
3. **16/16 `exam_practice.stimulus` ≠ `lesson.sources` mismatch:** Every lesson has a separate legacy synthetic extract in `exam_practice.stimulus` (e.g., L1: *"British journalist in Berlin, November 1918"*) that does **not** match `lesson.sources[0..4]` (L1: *"Bundesarchiv Bild 183-B24522"*). Unify or label clearly so pupils never click the wrong source.
4. **306 raw Markdown `**...**` spans** inside HTML `<p>` strings (verify renderer; normalize to `<strong>` with `audio_hashes.json` refresh at `$0.00` TTS if desired).

---

### 4.2 `usa` — Option 33: The USA, 1954–75: Conflict at Home and Abroad (`1HI0/33`)

**Stats:** 16 lessons | 80 blocks | **9,118 words** (avg **114.0w/blk**, **569.9w/lsn**, min `99w`, max `127w`) | **`0` blocks `< 95w`** (`0` `< 85w`)
**Note:** Deepest prose of all 4 Paper 3 units. **12 minor `language-strict` warnings** (`116–125w` slightly above `115w` target + `L6.1` *"scant"* — do **not** trim purely for cosmetic target per `AGENTS.md` §4.3!).

#### Real 2018–2025 Past-Paper Stress Test Matrix (`1HI0/33`)

| Series | Q | Verified Question / Focus & Stimulus Bullets | Mapped Block(s) | Rating | Exact Finding & Gap Analysis | Fix Track |
|---|---|---|---|---|---|---|
| **June 2018** | Q3a–d | *Effects of the Tet Offensive on American attempts to win the Vietnam War* | `L12.1` (109w), `L12.2` (103w) | **GREEN** | Covers 30 Jan 1968, 80k troops, 100+ cities, US Embassy (19 commandos), Hue (4 wks), 50k communist dead, Credibility Gap, Cronkite (27 Feb), Johnson's exit. **Minor AMBER nuance:** omits **Westmoreland's request for 206,000 extra troops** & **Khe Sanh**. | Optional `$0.00` mock detail |
| **June 2019** | Q2 (12m) | *"Explain why US involvement in the Vietnam War changed under President Nixon."* **Bullets:** `Vietnamisation`; `Bombing of North Vietnam`. | `L12.3` (122w), `L12.4` (112w), `L15.2` (117w) | **GREEN** | Strong on Nixon Doctrine, `543k→156k`, Vietnamisation, Cambodia (1970), Laos (1971), Easter Offensive (1972) + bombing Hanoi/Haiphong, Linebacker II. **Minor:** omits **`Operation Lam Son 719`** & **`Operation Linebacker I`** names in prose (`Lam Son 719` is in `L12` Source D only). | Optional `$0.00` |
| **Nov 2020** | Q2 (12m) | *"Explain why there was opposition to the civil rights movement in the years 1954–60."* **Bullets:** `Ku Klux Klan`; `Dixiecrats`. | `L4.1–4.5` (110–117w) | **GREEN** | Exemplary: White Citizens' Councils, Emmett Till, Sumner trial, KKK bombings ("Bombingham"), Dixiecrats, Strom Thurmond 24h filibuster, watered-down 1957 Act. | None |
| **Nov 2020** | Q3a–d | *Reasons for the failure of the USA in Vietnam* | `L16.3–16.5` (99–114w) | **GREEN** | Covers Vietnamese nationalism, 1m+ losses, VC tactics, USSR/China aid, Ho Chi Minh Trail, 12-month rotations, heroin/fragging, ARVN corruption, Search & Destroy alienation, home front, `58,220` dead, War Powers Act. | None |
| **Nov 2021** | Q2 (12m) | *"Explain why the USA sent combat troops to Vietnam in 1965."* **Bullets:** `Vietcong attack on the US base at Pleiku (1965)`; `weakness of the government of South Vietnam`. | `L10.1` (114w), `L10.4` (113w), `L10.5` (115w) | **GREEN** | Hits **both exact bullets verbatim**: Pleiku (`7 Feb 1965`, 8 dead, 100+ wounded), 10 governments in 18 months, ARVN desertions, 40% VC villages, Da Nang Marines (`8 Mar 1965`). | None |
| **Nov 2021** | Q3a (8m) | *Position of Black Americans in the 1950s* | `L1.1–1.5` (110–115w) | **GREEN** | Strong on *Plessy*, Jim Crow, poll taxes, literacy tests, grandfather clauses, jury exclusion, NAACP, CORE, Double V, EO 9981. | None |
| **June 2022** | Q1 (4m) | *Search and Destroy missions in Vietnam* | `L11.5` (117w) | **GREEN** | Strong: Westmoreland, Hueys, "Zippo missions", body count metric, civilian alienation. | None |
| **June 2022** | Q2 (12m) | *"Explain why opposition in the USA to the Vietnam War increased in the years 1964–73."* **Bullets:** `My Lai Massacre, 1968`; `Kent State University, 1970`. | `L13.1–13.5` (111–123w) | **GREEN** | Exemplary coverage of TV Living Room War, Ali, draft system, SDS, My Lai (16 Mar 1968, 347–504 killed, Hersh, Lt. Calley), Kent State (4 May 1970, 67 rounds, 4 dead, 2m student strike), Pentagon Papers. **Minor:** **1969 Draft Lottery** is in `L13` Q1/Source C only, absent from `L13.2` prose. | Optional `$0.00` note |
| **June 2022** | Q3a (8m) | *Methods used by the Black Panther movement* | `L7.3` (115w), `L7.5` (120w) | **GREEN** | Strong: Newton & Seale, armed patrols, Ten-Point Program, Capitol walk-in (May 1967), Free Breakfast (20k children), free clinics, sickle-cell testing, COINTELPRO, Fred Hampton. | None |
| **June 2023** | Q1 (4m) | *Strategic Hamlet Program in Vietnam* | `L9.4` (114w) | **GREEN** | Covers 1962 launch, forced relocation from ancestral lands into wired compounds, peasant backlash, Buddhist Crisis. | None |
| **June 2023** | Q2 (12m) | *"Explain why the USA was involved in the peace negotiations (1972–73) about the war in Vietnam."* **Bullets:** `President Nixon`; `Ho Chi Minh Trail`. | `L15.1–15.2`, `L11.3`, `L14.5` | **GREEN** | Covers Nixon, Kissinger, Le Duc Tho, Linebacker II, 1972 election,Trail resilience through Laos/Cambodia (`30k` shock brigades). | None |
| **June 2023** | **Q3a (8m)** | ***Freedom Summer (1964)*** *(verified from Pearson/SaveMyExams)* | **`L6.3` (1 sentence — 19 words!)** | **RED** | **CRITICAL PAST-PAPER GAP:** Despite `18` mentions across `usa.json` (quizzes/mocks/notes), **`narrative_blocks` gives Freedom Summer ONE 19-word sentence**: *"Yet that same Freedom Summer, the Ku Klux Klan Mississippi murders of three voter-registration volunteers proved Southern ballot boxes remained closed."* **Missing from prose:** **James Chaney, Andrew Goodman, Michael Schwerner**, **Neshoba County / Philadelphia MS**, **SNCC / Bob Moses**, **~1,000 Northern volunteers**, **Freedom Schools**, **MFDP & Fannie Lou Hamer**, and terror stats (`30+` bombed churches/homes, `~1,600` registered). Also `L6` crams **8 major exam topics** (Birmingham, March on Washington, CRA 1964, Freedom Summer, Mississippi murders, Selma, VRA 1965) into one 581w lesson! | **RED — Delta Studio TTS required** (`L6.3` / `L6.4` expansion — or `$0.00` temporary Layer 3 source boost until TTS refresh!) |
| **June 2024** | Q1 (4m) | *Treatment of Black Americans in the 1950s* (Robert F. Williams account, 1958) | `L1.1–1.5`, `L4.1–4.4` | **GREEN** | Fully answerable from taught Jim Crow, KKK, Emmett Till, and legal-impunity context. *(Robert F. Williams is Source A context only, not a spec requirement.)* | None |
| **June 2024** | Q2 (12m) | *"Explain why the USA was not able to win the war against the Vietcong in the years 1964–73."* **Bullets:** `Vietcong use of booby traps`; `US use of Agent Orange`. | `L11.2` (112w), `L11.4` (111w) | **GREEN** | Hits **both bullets directly**: punji traps, tripwire grenades, mines (`>10%` US casualties), Cu Chi 250 km; Operation Ranch Hand, 20m gallons Agent Orange, napalm, cancers/birth defects. | None |
| **June 2024** | Q3a–d | *Achievements & role of Martin Luther King Jr. in the civil rights movement* (`Int 2`: role exaggerated; local activists, riots, Black Power) | `L3`, `L6`, `L8` | **GREEN** | Exceptionally balanced for AO4: credits Jo Ann Robinson/WPC, E.D. Nixon, Ella Baker/SNCC, Randolph/Rustin, Bevel, John Lewis alongside King, plus Chicago failure (1966) and Black Power split. **Minor AMBER:** omits **MLK's April 1967 Riverside speech** opposing Vietnam (ties Civil Rights ↔ Vietnam!). | Optional `$0.00` mock/note |
| **June 2025** | Q1 (4m) | *Ho Chi Minh Trail* (photograph of supplies carried along trail) | `L11.3` (119w) | **GREEN** | Covers Laos/Cambodia route, reinforced bicycles, Russian trucks, 30,000 Youth Shock Brigades. | None |
| **June 2025** | Q2 (12m) | *"Explain why the Montgomery Bus Boycott (1955–56) was successful."* **Bullets:** `Montgomery Improvement Association (MIA)`; `US Supreme Court`. | `L3.1–3.5` (108–120w) | **GREEN** | Exemplary: Rosa Parks, WPC 52k leaflets, MIA, King, 381-day 300-vehicle carpool, 65% bus revenue loss, ***Browder v. Gayle*** (13 Nov 1956), SCLC (Jan 1957). | None |
| **June 2025** | Q3a–d | *Escalation of US involvement in the Vietnam War* (`Src B`: 1961 top-secret memo on Kennedy helicopters; `Int 1`: Kennedy vs `Int 2`: Johnson) | `L9.4–9.5` (114w, 112w), `L10.1–10.5` | **AMBER** | Strong on Kennedy (`900→16,000` advisers, Strategic Hamlet, Diem coup) vs Johnson (Tonkin, Rolling Thunder, Pleiku, Da Nang). **Minor Source-B detail gap:** prose does not mention **Kennedy's 1961 H-21 Shawnee helicopter / transport deployment** (though `L9` Source C is literally an H-21 helicopter photo!). | **AMBER — `$0.00`** (note in `L9` source caption/mock model) |

#### USA Secondary / Hygiene Findings
- **AMBER (Crowding):** `L6` packs **8** spec/exam milestones into `581w` (causing **Freedom Summer** to collapse to 1 sentence!).
- **AMBER (`$0.00`):** `L6.1` refers to *"Letter from Birmingham Jail"* in Source A only (not mentioned in prose); `L13.2` omits the **Dec 1969 Draft Lottery** (present only in `L13` Q1/Source C).
- **Hygiene (`$0.00`):** **12/16** `exam_practice.stimulus` items diverge from `lesson.sources[0]`; **263 raw `**` Markdown spans** inside HTML `<p>`; `L6.1` flagged *"scant"* by readability script; `key_individuals` (21) lacks **Ella Baker** and **Fannie Lou Hamer** (high-value AO4 balance for June 2024 MLK debate!).

---

### 4.3 `russia_soviet_union` — Option 30: Russia and the Soviet Union, 1917–41 (`1HI0/30`)

**Stats:** 16 lessons | 80 blocks | **7,486 words** (avg **93.6w/blk**, **467.9w/lsn**, min **`69w`**, max `123w`) | **46 blocks `< 95w`** (**17 `< 85w`**!)
**Chronology quirk noted:** `L6.5` (*Consequences of the Civil War*) finishes in **1921**, then `L7.1` (*Red Terror & Romanovs*) jumps back to **July 1918** (mild narrative flashback vs `AGENTS.md` §4.4).
**Thin Hotspots (`< 85w`):** `L1.2` (79w), `L1.4` (81w), `L2.2` (83w), `L7.3` (84w), `L12.2` (84w), `L12.4` (80w), `L12.5` (84w), **`L13.1` (76w)**, `L13.4` (83w), `L14.4` (84w), `L15.2` (81w), **`L15.3` (73w)**, **`L15.4` (79w)**, `L15.5` (81w), `L16.1` (83w), **`L16.3` (78w)**, **`L16.4` (69w — thinnest block across ALL 4 Paper 3 units!)**.

#### Real 2018–2025 Past-Paper Stress Test Matrix (`1HI0/30`)

| Series | Q | Verified Question / Focus & Stimulus Bullets | Mapped Block(s) | Rating | Exact Finding & Gap Analysis | Fix Track |
|---|---|---|---|---|---|---|
| **SAMs** | Q2 (12m) | *"Explain why the Bolsheviks were able to seize power in Russia in October 1917."* **Bullets:** `food shortages`; `leadership of Trotsky`. | `L4.1–4.5` (99–104w) | **GREEN** | Strongest KT in unit: April Theses, July Days, Trotsky/MRC, Aurora, Winter Palace, Second Congress walkout. | None |
| **June 2018** | Q2 (12m) | *"Explain why Stalin introduced the purges in the Soviet Union in the 1930s."* **Bullets:** `economic problems`; `assassination of Kirov`. | `L10.1` (90w), `L10.2` (107w) | **AMBER** | Kirov murder (1 Dec 1934) covered well, **but `economic problems` gets only 8 words** (*"blaming 'wreckers' when factory targets failed"*)! **Missing:** **Shakhty trial (1928)** / blaming specialists for Five-Year Plan failures & 1932–33 famine, **Ryutin Platform (1932)**, **1937 Radek/Pyatakov trial** names, and total **Gulag detainee/death figures** (`~8m` inmates). | **AMBER — Delta Studio TTS** (`L10.1` + `L10.5`) |
| **June 2018** | Q3a–d | *Problems faced by the Provisional Government* *(16m theme verified via SaveMyExams/PMT)* | `L3.1–3.5` (92–103w) | **AMBER** | Good on Dual Control, Order No. 1, Milyukov, land delay, June Offensive (400k), Kornilov. **Missing:** **July Days cross-link**, **coalition split** (Kadets vs SRs/Mensheviks), and **Prince Lvov's resignation** explaining why Kerensky became PM. **No** dedicated Q3a–d suite for Prov Govt in `L3` (`$0.00` mock check). | **AMBER — `$0.00`** mock/suite + optional Delta TTS (`L3.1`, `L3.3`) |
| **June 2019** | Q2 (12m) | *"Explain why there was a revolution in Russia in February 1917."* **Bullets:** `living standards`; `the First World War`. | `L1.1–1.5` (79–104w), `L2.1–2.5` (83–99w) | **AMBER** | Good on Tannenberg, 5m losses, 300% living-cost jump, 145k Jan strike, Putilov lockout, IWD, Cossacks, Volynsky mutiny, Pskov abdication. **Thin blocks:** `L1.2` (`79w` peasant discontent — no land hunger/context), `L1.4` (`81w` Tsar as commander), `L2.2` (`83w`). | **AMBER — Delta TTS** optional polish |
| **June 2019** | Q3a–d | *Achievements of the Five-Year Plans* *(16m theme verified via SaveMyExams; exact verbatim bullets unverified)* | `L14.1–14.5` (84–99w) | **AMBER** | Solid core (`Gosplan`, 3 FYPs, Magnitogorsk, Kuznetsk, Dnieproges, coal `35→166m`, steel `18m`, Belomor 25k dead, Stakhanov 102t/14×). **Missing top-band precision:** **pig iron / oil tonnage**, **First Plan officially declared complete in 4 years (1932)** vs missed quotas, **specific consumer-goods collapse stats**. (`L16` already holds the FYP Section B suite!) | **AMBER — Delta TTS** (`L14.4`, `L14.5`) |
| **Nov 2020** | Q2 (12m) | *"Explain why the Civil War broke out in 1918."* **Bullets:** `Czech Legion`; `Treaty of Brest-Litovsk`. | `L5.4–5.5` (112w, 90w), `L6.1` (123w) | **GREEN** | Explicitly hits both bullets + Constituent Assembly + grain seizures + Whites/Greens. (`L6.1` is 123w — richest block in unit.) | None |
| **Nov 2020** | Q3a–d | *Conditions for workers in towns, 1928–41* *(16m theme verified via SaveMyExams)* | **`L15.1–15.5` (402w TOTAL! `73–88w`/blk)** | **AMBER-HIGH** | **Thinnest lesson in the entire Paper 3 suite (`402w` vs `~570w` in `usa`!)** — **every single block `< 90w`**. Has *kommunalki*, internal passports (1932), labour book (1938), 20-min-late crime (1940), Moscow Metro, tripled doctors. **Missing concrete 16m stats:** **real wages fell ~40–50% vs 1928**, **`~4–5 sq m` living space per person**, **bread ration grams**, **industrial safety/accident rates**, and **no** Section B Q3a–d suite in `L15`. | **AMBER-HIGH — Delta Studio TTS** (`L15.1–15.5` lift to ~105w/blk!) + `$0.00` Sec-B suite |
| **Nov 2021** | Q3a–d | *Challenges facing the Bolsheviks, 1921–24* *(16m theme verified via SaveMyExams; exact sub-prompts unverified)* | `L7.3–7.5` (84–99w), `L8.1–8.2` (115w, 94w) | **AMBER** | **Thin:** `L7.3` (`84w`), `L7.4` (`90w`). Covers Volga famine (5m), Tambov (named only — **no Antonov / gas / 50k Red troops**), Kronstadt (**no casualty/Solovki figure**), Ban on Factions, USSR 1922, NEP, Scissors Crisis. | **AMBER — Delta TTS** (`L7.3`, `L7.4`) |
| **June 2022** | Q3a–d | *Reasons why Stalin won the struggle for power against his rivals* *(16m theme verified via SaveMyExams)* | `L9.1–9.5` (93–109w) | **GREEN** | Solid: Lenin's Testament (suppressed May 1924), Trotsky/funeral trick, General Secretary patronage, Lenin Enrolment (500k), Triumvirate, Socialism in One Country vs Permanent Revolution, United Opposition, 1928 grain crisis, Bukharin/Right Deviationists. | None |
| **June 2023** | Q2 (12m) | *"Explain why the NEP was introduced in 1921."* **Bullets:** `War Communism`; `the Kronstadt Mutiny`. | `L7.2–7.4` (84–90w), `L8.1` (115w) | **GREEN / AMBER** | Both bullets strongly grounded in `L8.1` (`115w`) and `L7.2–7.4`. Thin `L7.3` (`84w`) could benefit from Tambov/strike scale stats. | Minor — bundle with `L7` above |
| **June 2024** | Q2 (12m) | *"Explain why the Provisional Government became increasingly unpopular in the period March to October 1917."* *(verified stem; exact bullets not indexed publicly)* | `L3.2–3.5` (92–103w), `L4.2` (101w) | **GREEN** | Covers continuing WWI, June Offensive, land delay, Dual Control, Order No. 1, Kornilov, inflation. | None |
| **June 2025** | Q2 (12m) | *"Explain why the Civil War broke out in 1918."* **Bullets:** `Treaty of Brest-Litovsk`; `the White armies`. *(verified via PMT!)* | `L5.4–5.5`, `L6.1` (123w) | **GREEN** | Both exact bullets covered richly in `L5.4` + `L6.1`. | None |
| **2022–2025** | Q1 / Q3a–d | *(Restricted live sub-question wording for Option 30 2023–2025 Q1 & Q3a–d not publicly indexed — stress-tested against remaining high-frequency spec topics below)* | `L13` (**427w**), `L16` (**428w**), `L11` (464w), `L12` (448w) | **AMBER** | **`L13` (Collectivisation, `76–92w`/blk):** `L13.1` (`76w`) lacks **1927–28 grain crisis**, **no `sovkhoz` (state farm) vs `kolkhoz`**, **no harvest tonnage (`73m→68m t`) or export surge**. **`L16` (Women & Ethnic Minorities, `69–102w`/blk):** `L16.4` is **`69w`** (thinnest block in ALL 4 units!), `L16.3` is **`78w`**, `L16.1` is **`83w`**. | **AMBER-HIGH — Delta Studio TTS** (`L13`, `L16`) |

#### Russia Structural & Quality Notes
- **`section_b_suites` (4) + `mock_exams` (4):** Well-structured (`KT1–KT4`), though **in-lesson Q3a–d** only covers 4 topics (*October 1917, Civil War victory, Purges, Five-Year Plans*). Adding `$0.00` Section B mock suites on **Provisional Government**, **Town Workers (1928–41)**, and **Collectivisation** would match real past-paper rotation.
- **Multi-perspective dossiers (`14`):** Only 2 women/witnesses (`Kollontai`, `Akhmatova`); consider `$0.00` addition of **peasant/kulak** and **ethnic minority (e.g., Ukrainian/Central Asian/Korean)** dossiers.

---

### 4.4 `maos_china` — Option 32: Mao’s China, 1945–76 (`1HI0/32`)

**Stats:** 16 lessons | 80 blocks | **7,310 words** (avg **91.4w/blk**, **456.9w/lsn**, min `79w`, max `107w`) | **63 out of 80 blocks `< 95w` (78.8%!)** (`5` `< 85w`)
**Freshness & HTML:** **100% FRESH** (`verify_unit_freshness.cjs` passes cleanly!), `0` raw `**` markdown, `0` stimulus mismatches, `0` duplicates! **The ONLY weakness is systemic prose compression** — every single block across `L3`, `L4`, `L8`, `L10`, `L12`, `L13`, `L14`, `L15`, and `L16` is `< 95w`!

#### Real 2018–2025 Past-Paper Stress Test Matrix (`1HI0/32`)

| Series | Q | Verified Question / Focus & Stimulus Bullets | Mapped Block(s) | Rating | Exact Finding & Gap Analysis | Fix Track |
|---|---|---|---|---|---|---|
| **June 2018** | Q2 (12m) | *Mao's introduction of the Cultural Revolution* *(verified theme via SaveMyExams; exact bullets unverified verbatim)* | `L9.1–9.5` (85–102w) | **AMBER** | Solid concepts (`Second Line`, `dead ancestor`, Socialist Education, university bias, Lin Biao/Little Red Book, Jiang Qing/Yao Wenyuan, *Hai Rui*, May 16 Circular, Yangtze swim, *Bombard the Headquarters*). **Missing:** **Wu Han / Peng Zhen** context stays tight (`L9.4` 96w, `L9.5` `85w`). | Optional Delta TTS polish |
| **June 2018** | Q3a–d | *Reasons for the success of the CCP in the Civil War* *(verified via SaveMyExams/Revisely)* | `L1.1–1.5` (92–103w) | **AMBER** | Covers Hurley/Chongqing, GMD 3m vs CCP 1m, Yan'an retreat, land redistribution, Lin Biao Manchuria (470k), Huaihai (5m cart-pushers), hyperinflation, Shanghai pavement discipline. **Missing named exam anchors:** **`Liaoshen`**, **`Pingjin` (peaceful Beijing handover)**, **`Three Rules of Discipline & Eight Points for Attention`**, and **US aid figure (`~$3bn`)**. | **AMBER — Delta TTS** (`L1.2`, `L1.3`) |
| **June 2019** | Q2 (12m) | *CCP's consolidation of power (1951–52)* *(verified theme via SaveMyExams)* | `L3.1–3.5` (87–97w) | **AMBER** | Accurate coverage of Suppress Counter-Revolutionaries (700k+), **all 3 Antis**, **all 5 Antis**, Liu Qingshan/Zhang Zishan, 450k firms, *hukou*. **Missing:** **Thought Reform campaign (1951–52)** targeting intellectuals! Also 4/5 blocks `< 95w`. | **AMBER — Delta TTS** (`L3.2–3.5`) |
| **June 2019** | Q3a–d | *Effects of the Cultural Revolution* *(verified via SaveMyExams/Revisely)* | `L11.1–11.5` (**455w total**, `85–100w`/blk) | **AMBER** | Covers Liu Shaoqi's death, Deng/son, Lin Biao/Project 571, 130m missed schooling, Lost Generation, -14% industry 1967, 17m sent-down youth. **Missing:** **1969 Ussuri River Sino-Soviet border clash** name (only *"Soviet border skirmishes"* in `L12.1`), **April 1976 Tiananmen Incident** exact label (`L12.4`). 4/5 blocks `< 95w`. | **AMBER — Delta TTS** (`L11.2–11.5`) |
| **Nov 2020** | Q3a–d | *Achievements and impact of the First Five-Year Plan* *(verified theme via SaveMyExams)* | `L6.1–6.5` (`89–97w`/blk) | **AMBER** | Strong substance ($300m Soviet loans, 156 projects, 10k engineers, Anshan, 88% heavy industry, steel `1.35→5.35m`, coal `130m`, `19%/yr`, Wuhan Bridge, consumer shortages, `4%/yr` farming lag). Just tight (`3/5` blocks `< 95w`). | Optional Delta TTS polish |
| **June 2022** | Q3a–d | *Causes and responsibility for the Great Famine (1958–62)* *(verified theme via SaveMyExams)* | `L7.1–7.5` (`92–99w`/blk) | **AMBER** | Strong concepts (communes, Lysenkoism, Four Pests/sparrows, backyard furnaces, Lushan/Peng Dehuai, 1,400 Soviet experts, 30–45m deaths). **Missing top-band stats:** **`10.7m tonnes` 1958 steel target**, **real grain drop (`200m→143m tonnes`)**, **`Xinyang` Henan** in prose (in Source E only!). | **AMBER — Delta TTS** (`L7.2–7.5`) |
| **June 2023** | Q3a–d | *Reasons for launching the Cultural Revolution* *(verified theme via SaveMyExams)* | `L9.1–9.5` (466w) | **GREEN / AMBER** | Covered well + **`L12` has the full Section B suite** on Cultural Revolution reasons! | See June 2018 Q2 |
| **June 2024** | Q1 (4m) | *"Give two things you can infer from Source A about the actions of the Red Guards during the Cultural Revolution."* *(verified Pearson/Docsity)* | `L10.1–10.5` (**ALL 5 blks `< 95w`**, `83–93w`) | **AMBER** | Hits 11m Tiananmen rallies, Song Binbin, Four Olds, Jiang Qing, January Storm, "jet-plane", Lao She, factional PLA depot raids — crisp, just thin (`83–93w`). | **AMBER — Delta TTS** optional |
| **June 2024** | **Q2 (12m) / Q3a–d (16m)** | ***"Explain why there were changes in health provision in China in the years 1949–76."*** + ***Healthcare reforms & barefoot doctors*** *(verified MathsGenie + Revisely + SaveMyExams!)* | **`L15.4` (85w), `L15.5` (90w)** | **RED** | **HIGHEST-PRIORITY PROSE GAP IN `maos_china`:** Only **`175 words` total** cover the **entire June 2024 12m/16m exam topic**! **Missing from `narrative_blocks`:** (1) Mao's **`June 26 Directive` (1965)** by name (*11 mentions in JSON — zero in prose!*), (2) **Cooperative Medical Scheme (CMS)** funding model (*`0` mentions anywhere in file!*), (3) **urban-vs-rural doctor ratio / health-budget skew** (e.g., ~90% of trained doctors/budget serving cities vs 80%+ rural population), (4) exact **schistosomiasis** / opium eradication context (*uses "snail-fever" only*). | **RED — Delta Studio TTS required** (`L15.4` + `L15.5` expanded to ~110–115w each) + `$0.00` Sec-B suite |
| **June 2025** | Q1 (4m) | *Status of women in China under Mao* *(verified PMT)* | `L14.1–14.5` (**ALL 5 blks `< 95w`**, `87–94w`) | **AMBER** | Strong substance (foot binding, 1950 Marriage Law, 400k divorces in 1951, male backlash, communes/canteens, *danwei*, Iron Girls, 8 vs 10 work-points, `<13%` CCP members, double burden). All 5 blocks `< 95w`! | **AMBER — Delta TTS** optional |
| **2022–2025** | Q2 (12m) | *Other verified SavemyExams 12m themes:* **GLF failed** (`backyard furnaces`, `Mao's leadership`), **Communes problems 1958–62**, **Attacks on religion** | `L7` (476w), `L16` (**444w, ALL `< 95w`**), `L4` (**433w, `L4.4` `79w`!**) | **AMBER** | `L4.4` (*Anti-Rightist Purge*) is **`79w`**; `L8.2` (*Restore Private Farming*) is **`82w`**; `L16.3–16.5` (Christianity, Confucianism, Buddhism, Islam) omit **Dalai Lama (1959)** and **Buddhist/Islamic Patriotic Associations**. | **AMBER — Delta TTS** (`L4`, `L8`, `L16` uplift batch) |

> **Mao's China Spec Coverage Note:** Exact Q2/Q3 wording for `Nov 2020–2021`, `June 2022 Q2`, `June 2023 Q2`, and `June 2025 Q2–Q3` was not fully indexed publicly online; the above matrix cross-tests **every verified topic** from Pearson/PMT/MathsGenie/Revisely/SaveMyExams plus **every** high-frequency spec bullet in `paper3_32_maos_china.json`.

---

## 5. Remediation Roadmap — `$0.00` TTS vs. Delta Studio TTS

### Phase A — Zero-TTS (`$0.00`) Structural & Exam-Bank Fixes (No Audio Regeneration!)
1. **`weimar_nazi_germany` freshness sync:** Run `node scripts/sync_unit.cjs weimar_nazi_germany` (no `--audio`) after reviewing the 16-lesson diff to resolve `data/` ↔ `public/units/weimar_nazi_germany/data.json` drift.
2. **`weimar_nazi_germany` Issue 6 Erratum (June 2026):** Re-label/re-organise Concordat & Reich Church from `KT 3.2` (`L10`) to `KT 3.3` (`L11`) across lesson headings, `spec_trees`, `mindmaps`, and workbook titles (`$0.00` if prose stays intact — or pair with Phase B if moving blocks).
3. **`weimar_nazi_germany` (16/16) & `usa` (12/16) `exam_practice.stimulus` alignment:** Reconcile or clearly distinguish legacy synthetic `exam_practice.stimulus` extracts from museum-provenance `lesson.sources[0..4]`.
4. **Paper 3 June 2025 format check (`Q2a/Q2b` choice + 90-min timing + L2 stimulus cap removal):** Audit `mock_exams` and teacher guidance across all 4 units.
5. **High-value `$0.00` Section B suites & mock models:**
   - `weimar_nazi_germany`: Add **Weimar Culture (1924–29)** (`June 2023`) + **Living Standards (1933–39)** (`June 2025`, real wages/KdF stats/New Plan).
   - `usa`: Add **Ella Baker** & **Fannie Lou Hamer** key-individual dossiers; note **1961 Kennedy helicopters** (`June 2025`), **1969 Draft Lottery**, **MLK Riverside 1967**, and **Lam Son 719 / Linebacker I** in mocks/source captions.
   - `russia_soviet_union`: Add **Provisional Government** (`June 2018`) & **Workers in Towns 1928–41** (`Nov 2020`) Section B suites + peasant/ethnic-minority dossiers.
   - `maos_china`: Add **Healthcare & Barefoot Doctors** (`June 2024`) Section B suite (after Phase B prose fix!).
6. **Optional formatting normalization (`$0.00` TTS):** Convert raw Markdown `**...**` spans (`306` Weimar, `263` USA) to `<strong>...</strong>` with `audio_hashes.json` refresh per `AGENTS.md` §6.4.

### Phase B — Prioritised Delta Studio TTS + 6-Surface Freshness Closeout *(Pending User Sign-Off)*
*(Per `AGENTS.md` §4.3 — run all 5 pre-TTS gates before spending Studio credits; touch ONLY changed blocks via SHA-256 delta hashing.)*

| Priority | Unit | Exact Blocks to Expand / Deepen | Why (Real Past-Paper Proof) | Approx. Delta Blocks |
|---:|---|---|---|---:|
| **P1 (RED)** | **`usa`** | `L6.3` (+ optional `L6.4` split balance) | **June 2023 Q3a (*Freedom Summer 1964*):** expand 19w single sentence to name **Chaney, Goodman, Schwerner**, Neshoba County, **Bob Moses/SNCC**, **Freedom Schools**, **MFDP/Fannie Lou Hamer**, and voter stats. | `1–2` blocks |
| **P1 (RED)** | **`maos_china`** | `L15.4`, `L15.5` | **June 2024 12m/16m (*Healthcare & barefoot doctors*):** add **`June 26 Directive` (1965)**, **Cooperative Medical Scheme (CMS)**, urban-vs-rural doctor/budget skew, and *schistosomiasis* detail. | `2` blocks |
| **P2 (AMBER-HIGH)** | **`russia_soviet_union`** | `L15.1–15.5` (`402w`→`~520w`), `L13.1–13.5` (`427w`→`~520w`), `L16.1, 16.3, 16.4` (`69–83w`→`~100w`), `L10.1, 10.5` | **Nov 2020 16m (*Town workers*)**, **June 2018 Q2 (*Purges economic problems / Shakhty / Ryutin*)**, **Collectivisation (*1927–28 grain crisis, sovkhoz, harvest tonnes*)**, and **Ethnic minorities (`L16.4` `69w` floor)**. | `15` blocks |
| **P2 (AMBER-HIGH)** | **`maos_china`** | `L1.2–1.3`, `L3.2–3.5`, `L4.4`, `L7.2–7.5`, `L8.2, 8.5`, `L11.2–11.5`, `L16.3–16.5` | **June 2018/2019/2022/2024/2025** uplift: *Liaoshen/Pingjin*, *Thought Reform*, *10.7m steel / Xinyang*, *Ussuri 1969 / Tiananmen Incident*, *Dalai Lama 1959*, lifting `<85w` blocks (`L4.4` `79w`, `L8.2` `82w`, `L10.4` `83w`). | `18–20` blocks |
| **P3 (AMBER)** | **`weimar_nazi_germany`** | `L1.5`, `L2.2`, `L7.3/7.5`, `L12.2`, `L14.1/14.3/14.5`, `L15.4–15.5`, `L16.2–16.5` | Polish **June 2025 Q3d (*Living standards*: real wages, KdF cruise take-up, New Plan)**, **June 2022 (*Youth*: eugenics, Adolf Hitler Schools)**, **Nov 2021 (*Constitution*: Reichsrat, 4-yr term, Versailles lost lands/navy)**, **Nov 2020 (*Kristallnacht*: red `J` / `Israel`/`Sarah`)**, plus `L12.2` (`88w`) and `L7.3` (**Thälmann**). | `12–14` blocks |

---

## 6. Post-Sign-Off Verification Protocol (`SKILL.md` Step 7)
For any unit approved for Phase B prose edits, execute **all 5 gates before TTS**:
1. `node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --strict`
2. `node scripts/audit_exam_question_spec_lock.cjs <unit_id> --strict`
3. `node scripts/audit_model_calibration.cjs <unit_id> --strict`
4. `node scripts/audit_donow_grounding.cjs`
5. `node scripts/audit_readability.cjs <unit_id> --strict`

Then run delta `--lessons-only --skip-tts` pre-check → Studio TTS synthesis → **6-surface freshness closeout** (`concept_widget` `prose_hash`, `stage_answers`, 5-Ring Mind Maps, data mirrors + `build_database.cjs`, detached 28p Master Textbooks, Cloudflare R2 audio/PDF syncs) → `node scripts/verify_unit_freshness.cjs <unit_id>` returning **`100% FRESH`**.


---

## 7. Remediation Complete Appendix (Dec 2026)

All approved Phase A (`$0.00` TTS) and Phase B (delta Studio TTS) remediations across **all 4 live Pearson Edexcel GCSE (9–1) History (`1HI0`) Paper 3 units** have been executed, synchronized across all 6 surfaces, uploaded to Cloudflare R2, and verified green.

### 7.1 Execution Summary Table

| Unit | Option | Prose Blocks Expanded | Studio TTS Clips | New Mock Section B Suites (`0` parens) | New Dossiers | Spec Word-Lock (`Narr / Infog / MM`) | Calibration | Do Now / Quiz Grounding | Readability Violations | Freshness |
|---|---|---:|---:|---|---|---:|---:|---:|---:|---|
| **`usa`** | 33 | **4** (`L6.B3`, `L9.B4`, `L12.B2`, `L13.B2`) | **5** (4 batch + 1 `L6.B3` trim) | *(existing Freedom Summer suite retained)* | **2** (*Ella Baker*, *Fannie Lou Hamer*) | `0 / 0 / 0` | `69/69` | `100%` | `0` | **`100% FRESH`** |
| **`maos_china`** | 32 | **19** (`L1.2–3`, `L3.2,4–5`, `L4.4`, `L7.2–3,5`, `L8.2`, `L10.4`, `L11.3–4`, `L12.1,4`, `L15.4–5`, `L16.4–5`) | **21** (19 batch + 2 format refresh) | **1** (*Healthcare Reform & Barefoot Doctors, 1949–76* in `lesson_15`) | — | `0 / 0 / 0` *(33 pre-existing MM gaps closed)* | `48/48` | `100%` | `0` | **`100% FRESH`** |
| **`russia_soviet_union`** | 30 | **20** (`L7.3–4`, `L10.1,4–5`, `L13.1–5`, `L14.4–5`, `L15.1–5`, `L16.1,3–4`) | **20** (batch) | **2** (*Provisional Government 1917* in `lesson_1_3`; *Town Workers 1928–41* in `lesson_4_3`) | **2** (*Pasha Angelina*, *Varlam Shalamov*) | `0 / 0 / 0` *(35 pre-existing MM gaps closed)* | `48/48` | `100%` | `0` | **`100% FRESH`** |
| **`weimar_nazi_germany`** | 31 | **12** (`L1.5`, `L2.2`, `L7.3,5`, `L12.2`, `L14.1,3,5`, `L15.4–5`, `L16.3,5`) | **12** (batch) | **1** (*Weimar Cultural Changes, 1924–29* in `lesson_1_4`) | — | `0 / 0 / 0` | `72/72` | `100%` | `0` | **`100% FRESH`** |
| **TOTAL** | **Paper 3** | **55 blocks** | **58 clips** | **4 new suites (`q3a–d`)** | **4 dossiers** | **`0 / 0 / 0` × 4** | **`237/237`** | **`100%` × 4** | **`0` × 4** | **`4/4 100% FRESH`** |

### 7.2 Structural, Format & Print Fixes Completed
- **Paper 3 June 2025 Format Updates (`src/exam_practice_zone.js`):** Updated Q1 and 12-Mark structure-strip subtitles to reflect `1h 30m` total duration and `Q2a/Q2b` dual choice (from June 2025) alongside the removed Level 2 stimulus cap.
- **Weimar Hygiene & Erratum Fixes:**
  - Fixed 2 pre-existing quiz/Do Now grounding failures: `L3 Q11` (`"A troop-free Rhineland backed by all powers"`) and `L10 Q16` + `L11 Do Now` (`"Hitler broke Concordat promises, staged priest trials, and created one united Protestant Reich Church"`).
  - Added **June 2026+ Issue 6 Erratum** signpost on `L10` `exam_practice` noting Pearson's shift of the Churches from `KT 3.2` into `KT 3.3`.
  - Enriched `L15 Q3d` `examiner_tip` with *Schacht's 1934 New Plan*, *~130,000 KdF cruises*, and *real wages vs food prices*.
  - Fixed `usa` Mind Map KT1.4 `"Emmett Till"` spelling typo.
  - Updated **3 curated Weimar Spotlight stages** (`lesson_1_2` S2, `lesson_2_3` S3, `lesson_4_2` S1), **5 Russia Spotlight stages**, and **1 Mao Spotlight stage** (`lesson_15` S4) with zero parentheses.
  - Fixed `scripts/render_weimar_28page_master_textbook.cjs` cover/back-cover legibility (`>= 7.5pt` across Pages 1 & 28, clean 2×2 `.cover-curriculum-strip` grid with hidden `.ccs-divider` dots, and Stage 2 spacing-only spread auto-fit) → **`28/28 OPTIMAL (0px overflow, 96–98% fill)`**.
- **Eyes-First Visual Asset Verification:** Swapped Russia Town Workers Source B from `l15_b1_urban_barracks_magnitogorsk.jpg` (which depicted women washing clothes in a river) to `l15_b3_torgsin_bread_queue_1930s.jpg` (authentic 1930s ration queue); verified `l03_b2_july_days_shooting.jpg`, `l15_b4_barefoot_doctor_manual.jpg`, and `wng_l04_b2_bauhaus_dessau_gropius.jpg`.
- **Recompiled Print Suites:**
  - 28-page Master Textbooks: `usa_textbook.pdf` (`28/28p`, `0px` overflow), `maos_china_28p_master_textbook.pdf` (`28/28p`, `100% OPTIMAL`), `russia_soviet_union_28p_master_textbook.pdf` (`28/28p`, `100% OPTIMAL`), `weimar_nazi_germany_textbook.pdf` (`28/28p`, `100% OPTIMAL`).
  - Pupil Workbooks: Mao `KT1–KT4` (`20/20p` each, Master `80/80p`), Russia `KT1–KT4` (`20/20p` each, Master `80/80p`), Weimar `KT1–KT4` (`20/20p` each, Master `80/80p`), USA recompiled via `sync_unit.cjs usa`.
  - Mark Schemes: USA (`63p` Master), Mao (`68p` Master), Russia (`68p` Master), Weimar (`67p` Master).
  - Pre-existing note logged for future optional polish: `usa_textbook.pdf` legacy Page 1/28 CSS labels (`6.2–7.2pt<7.5pt`, non-blocking), and Weimar Page 28 Card 5 Q10 mentions the 1941 T4 euthanasia protest (post-Aug 1939).

### 7.3 Final Release Checks & R2 Sync
- **`verify_unit_freshness.cjs` (4 units):** **`100% FRESH`** (0 stale artifacts across `public/data/*.json`, `database.json`, `public/database.json`, sidecars, Visual Story Sheets, and Master Textbook PDFs).
- **Cloudflare R2 Audio Sync (`sync:audio:r2`):** **59 uploaded**, 1,368 skipped, **0 failed** (`1.0s`).
- **Cloudflare R2 PDF Sync (`sync:pdfs:r2`, no `:clean`):** **218 uploaded**, 297 skipped, **0 failed** (`11.1s`).
- **`verify_sanitization.cjs`:** **20,099 files inspected, 0 issues.**
- **`npm run audit:security`:** Staff Security, 9/9 `school_config` API tests, Privacy/UK GDPR/Zero-Ping, and Historian Attribution **ALL 100% PASS**.
