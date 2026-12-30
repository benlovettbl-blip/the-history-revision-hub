# Pearson Edexcel International GCSE History (4HI1) — Empirical Calibration Research

> **Status:** Locked `25 December 2026` · Feeds `data/calibration/board_rubric_tables.json` (`word_envelope_override`) and `scripts/audit_mock_calibration_and_hygiene.cjs`.  
> **Copyright Note:** Official publicly hosted Pearson Edexcel Principal Examiner Feedback reports (**June 2025 `4HI1/01`** and **June 2023 `4HI1/02`**) were inspected strictly as quantitative rulers outside the repository. Zero copyrighted exam text or student prose is reproduced here.

## 1. Official Specification & Level-Ladder Lock
- **Zero SPaG marks** across ALL 4HI1 papers (`Paper 1` Depth Studies, `Paper 2 Section A` Historical Investigation, `Paper 2 Section B` Breadth Studies). Never print `+4 SPaG` or `+5 SPaG`.
- **Single-unit mock tariff:** `6 + 8 + 16 = 30 marks` (45 mins).
  - **Paper 1 (Germany, Cold War, USSR):** `(a)` Extract Impression `6m` (extract ONLY — zero own knowledge!) + `(b)` Two Effects `8m` + `(c)(i)` OR `(c)(ii)` Essay `16m` (both options carry stimulus bullet boxes).
  - **Paper 2A (USA, WW1):** `(a)` Two Features `6m` + `(b)` Cross-Reference Sources `8m` (BOTH agreement & difference required for Level 3!) + `(c)` Evaluate Interpretation `16m` (single question integrating sources + extract + own knowledge).
  - **Paper 2B (Medicine):** `(a)` Two Similarities/Differences `6m` + `(b)` Two Causes `8m` + `(c)(i)` OR `(c)(ii)` Thematic Essay `16m`.
- **Exact Level Grids Verified from Official PEF Reports:**
  - **6-mark stems (`p1a_impression_6m`, `p2a_features_6m`, `p2b_compare_6m`):** **3-level grid** (`Level 1: 1–2`, `Level 2: 3–4`, `Level 3: 5–6`).
  - **8-mark stems (`p1b_effects_8m`, `p2a_crossref_8m`, `p2b_causes_8m`):** **3-level grid** (`Level 1: 1–2`, `Level 2: 3–5`, `Level 3: 6–8`).
  - **16-mark stems (`p1c_essay_16m`, `p2a_interp_16m`, `p2b_essay_16m`):** **4-level grid** (`Level 1: 1–4`, `Level 2: 5–8`, `Level 3: 9–12`, `Level 4: 13–16`).

## 2. Empirical Exemplar Word Counts & Locked Envelopes

| Mark Tariff | Official PEF Exemplar Observations | Locked Summative `word_envelope_override` |
|---:|---|---:|
| **6 marks** | `4HI1/02` June 2023 p.20 top Level 3 (6/6, two clear features) ≈ **~135w** | **105–155w** |
| **8 marks** | `4HI1/01` June 2025 p.7 top Level 3 (7–8/8, two explained effects) ≈ **~185w** | **155–215w** |
| **16 marks** | `4HI1/01` p.9–11 & `4HI1/02` p.21–24 Level 4 essays run **~580–630w** (dense/repetitive) | **350–440w** *(concise sweet spot)* |

*Calibration Note:* Official 4HI1 Level 4 16-mark exemplars frequently reach 580–630w due to repetitive prioritisation paragraphs (which the June 2023 PEF explicitly notes are *"not really needed"*). Locking `350–440w` delivers unambiguous Level 4 depth, three separated aspects, and sustained criteria without padded bloat.

---

## Double-Blind Standardisation Audit (30 December 2026)

*Methodology & Copyright Hygiene:* 21 anonymised, randomly shuffled scripts (**11 real official Pearson `4HI1` candidate scripts** transcribed from June 2025 `4HI1/01` and June 2023 `4HI1/02` PEF PDFs spanning Levels 2–4 across Options 3, A1, A2, and B8, plus **10 disguised HistoryStep models**: 5 Summative Mock WAGOLLs and 5 In-Lesson Top Models) were stripped of all marks and commentaries and graded blind by isolated subagents. Temporary downloaded PDFs and scripts were deleted immediately after scoring (zero copyrighted prose retained).

### 1. Real Pearson 4HI1 Candidate Script Agreement (`n = 11`)
* **Exact Level Agreement:** **8 / 11 (72.7%)**.
* **Within ±1 Level:** **11 / 11 (100.0%)**.
* **Calibration Bias:** **Mean signed level error = `-0.273`** (`3` misses all `-1L` slightly harsh on `A2(a)`, `A1(c)`, and `A2(c)` where Pearson positive marking rewarded overall argument/features despite minor slips or unranked paragraphs).
* **Exact Boundary Refinements Locked into `examiner_memory_bank.json`:**
  1. **P1(a) `6m`:** Level 3 (`5–6/6`) requires analysing *how* language, tone, emphasis, and selective omission construct the impression.
  2. **P1(b) `8m`:** Keep the two effects distinct and exact (do not conflate the Reichstag Fire Decree with the Enabling Act).
  3. **P1(c)/P2B(c) `16m`:** Conclusions must synthesise *only* factors developed inside the body paragraphs (never introduce unargued external factors at the end).
  4. **P2A(a) `6m` & P2A(c) `16m`:** Under positive marking, two developed features still reach Level 3 despite a minor role/date slip, and balanced Extract C + Sources A/B + context reaches Level 4 without mandatory factor-ranking formulae.
  5. **P2A(b) `8m`:** State the *degree* of support (`"mainly disagrees, though agrees on..."`) with paired quotes from both sources for `7–8/8`.

### 2. Blind Evaluation of HistoryStep's Own Disguised Models (`n = 10`)
| HistoryStep Surface | Sampled Models | Blind Examiner Verdict | Key Finding |
| :--- | :--- | :--- | :--- |
| **Summative Mock WAGOLLs (`n = 5`)** | `ger 6m`, `ger 8m`, `ger 16m`, `ww1 8m`, `ww1 16m` | **5 / 5 Top Level (`6/6`, `8/8`, `15/16`, `8/8`, `14/16`)** | 100% locked at top band blind. |
| **In-Lesson Top Models (`n = 5`)** | `ger 6m (111w)`, `ger 8m (166w)`, `ger 16m (306w)`, `ww1 8m (171w)`, `ww1 16m (331w)` | **5 / 5 Top Level (`6/6`, `7/8`, `14/16`, `8/8`, `15/16`)** | Lean `306–331w` 16m essays already hit solid L4 (`14–15/16`)! Polished 2 minor items in `igcse_edexcel_germany` L1 (`8m` Rhineland date clarity & `16m` conclusion alignment). |
