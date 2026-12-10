# Deep Research Report: UK History Readability Benchmarks & Publisher Calibration

**Date:** 10 December 2026  
**Scope:** Whole-Hub Curriculum Readability Calibration (`KS2`, `KS3`, `GCSE`)  
**Trigger:** Classroom audit of `edexcel_medicine` Lesson `KT5.3` (Western Front) revealed medical-school/Latin jargon (*Clostridium perfringens*, *hypovolaemic shock*, *femoral/brachial arteries*, *Bartonella quintana*) and inflated block length (`112–115w`), producing a Flesch-Kincaid Reading Age of `18.7`.

---

## 1. UK National Literacy Research Findings

1. **GL Assessment — *Read All About It* (2020, 370,000+ UK secondary pupils):**
   - Average reading age required to comfortably access a reformed 9–1 GCSE exam paper: **15 years 7 months**.
   - **25% of UK 15-year-olds** have a reading age of **12 or below** (20% at 11 or below; 10% at 9 or below).
2. **Education Endowment Foundation (EEF) — *Improving Literacy in Secondary Schools* & Alex Quigley (*Closing the Reading Gap*, 2020):**
   - Readers need to know **95%** of words on a page for basic comprehension and **98%** for fluent reading without cognitive overload.
   - On a 300-word textbook page, dropping below 95% (15+ unfamiliar Tier 2/Tier 3 words) breaks conceptual comprehension even for attentive pupils.
   - **Disciplinary Literacy rule:** Teach essential **Tier 3** exam-spec vocabulary explicitly in context, while avoiding decorative **Tier 2** bloat and off-spec technical jargon that pupils will never write in an exam.
3. **Domain Limitations of Raw Flesch-Kincaid in History:**
   - Raw FK penalises legitimate historical proper nouns and required spec nouns (*Czechoslovakia, Boudicca, Passchendaele, Versailles*).
   - Measuring **Proper-Noun-Adjusted Prose FK** alongside **3+ syllable word density (%)** and **off-spec jargon hits** separates genuine academic inflation from authentic historical terminology.

---

## 2. Live Benchmark of Official Published UK History Textbooks

Measured on narrative prose samples extracted from `G:\My Drive\TEXTBOOKS` using the exact same Hub syllable/sentence counter (`audit_readability.cjs` algorithm):

| Published Textbook | Raw FK Reading Age | Prose-Only FK *(proper nouns capped at 2 syl)* | Avg Words / Sent | 3+ Syllable Density |
|---|---:|---:|---:|---:|
| **Hodder Edexcel GCSE Medicine (Foundation)** | **13.1** | **12.8** | 15.5 | **11.6%** |
| **Pearson Edexcel GCSE Medicine (Main Student Book)** | **13.5** | **13.2** | 16.4 | **11.7%** |
| **Pearson Edexcel GCSE Cold War (Main Student Book)** | **14.9** | **14.4** | 17.5 | **13.7%** |
| *Hub Pre-Pilot Baseline — `edexcel_medicine`* | *18.7* | *18.4* | *18.5* | *22.2%* |
| *Hub Pre-Pilot Baseline — `gcse_cold_war`* | *18.1* | *16.9* | *17.4* | *21.9%* |

**Key Evidence:** In the entire official Pearson Edexcel GCSE Medicine Student Book, `Clostridium`, `Bartonella`, `hypovolaemic`, and `femoral` appear **zero times**. Pearson covers the exact same specification requirement in plain, student-writable English (*"The soil in the region, which had been intensively farmed with large quantities of fertiliser before the war, contained the bacteria for both tetanus and gas gangrene."*).

---

## 3. Official Calibrated Hub Readability Targets

| Cohort | Pupil Ages | Target FK Reading Age *(Hard Cap)* | Prose-Only FK Cap | 3+ Syllable Density | Block Word Budget | Avg Words / Sent |
|---|---|---:|---:|---:|---:|---:|
| **KS2** | 7–11 | **9.5 – 11.5** *(cap 12.0)* | **11.5** | **<= 10.5%** | **50–75w** *(cap 85w)* | **10–13** *(cap 22w)* |
| **KS3** | 11–14 | **11.5 – 13.5** *(cap 14.0)* | **13.5** | **<= 13.0%** | **65–90w** *(cap 105w)* | **12–15** *(cap 25w)* |
| **GCSE** | 14–16 | **13.0 – 15.0** *(cap 15.5)* | **15.0** | **<= 15.0%** | **75–100w** *(cap 115w, 0 floor)* | **14–17** *(cap 28w)* |

---

## 4. Enforcement Architecture

1. **`scripts/audit_readability.cjs`:** Enforces calibrated FK caps, Prose-Only FK caps, 3+ syllable density caps, block length caps, and `OFFSPEC_JARGON_RE` checks across narrative blocks and student-facing surfaces (`--language-strict`, `--triage`).
2. **`narrative_audio_pending` Toggle (`src/engine/lesson_renderer.js`):** Allows immediate prose & workbook remediation without waiting for TTS audio regeneration credits by hiding stale Read-Aloud narrative controls per rewritten lesson while preserving primary source audio.
3. **Calibration Pilot (`edexcel_medicine` KT5.1–KT5.6):** Rewrites the 6 Western Front lessons to Pearson-calibrated clarity (`FK 13.0–15.0`, `<= 14.5%` 3+ syllable words, `0` off-spec jargon hits, `0` Spec Word-Lock gaps) and syncs Spotlights, Visual Story Sheets, and Western Front Workbooks 1-to-1.
