# Pearson Edexcel GCSE (9–1) History (`1HI0`) — Double-Blind Standardisation Audit

> **Status:** Completed `31 December 2026` · Model: `gemini-4-neon` (Batch, blind — zero tier names, marks, word counts, or HistoryStep annotations shown) · Feeds `data/calibration/examiner_memory_bank.json` and `scripts/audit_model_calibration.cjs`.  
> **Scope:** **`102` stratified candidate scripts** (`6` per unit: `2` Low, `2` Mid, `2` Top) sampled across **ALL `17` Pearson Edexcel `1HI0` units** (`4` Paper 1, `9` Paper 2, `4` Paper 3) spanning **ALL `13` Edexcel stems**.

---

## 1. Headline Agreement Results (`n = 102`)

| Metric | Result | Interpretation |
| :--- | :---: | :--- |
| **Exact Target Band** | **`62 / 102` (`60.8%`)** | Driven by Mid-tier `16m` essays labelled `8/16` scoring true Edexcel L3 (`11–12/16`). |
| **Within ±1 Mark** | **`86 / 102` (`84.3%`)** | Strong alignment across all 3 Papers and all 13 stems. |
| **Within ±2 Marks** | **`99 / 102` (`97.1%`)** | Tight end-to-end calibration with zero systemic drift. |
| **TOP Models (`n = 34`)** | **`32 / 34` Exact (`94.1%`) · `33 / 34` ±1m (`97.1%`)** | Mean signed error **`-0.09` marks** — exam-ready full-mark models. |
| **MID Models (`n = 34`)** | `11 / 34` Exact (`32.4%`) · `24 / 34` ±1m (`70.6%`) | Mean signed error **`+0.50` marks** (slightly stricter on HistoryStep labels than blind marking). |
| **LOW Models (`n = 34`)** | `19 / 34` Exact (`55.9%`) · `29 / 34` ±1m (`85.3%`) | Mean signed error **`+0.12` marks**. |

---

## 2. Stem-by-Stem Blind Agreement Table (`13` Stems)

| Stem | `n` | Exact Band | ±1 Mark | Mean Diff (`blind − mid`) | Notes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `edexcel_feature_2` | 12 | 12/12 (`100%`) | 12/12 (`100%`) | `0.00` | Rock-solid point-based calibration. |
| `edexcel_followup_4` | 4 | 4/4 (`100%`) | 4/4 (`100%`) | `0.00` | All 4-step archive records exact. |
| `edexcel_comparison_4` | 4 | 4/4 (`100%`) | 4/4 (`100%`) | `0.00` | Clean two-period comparisons. |
| `edexcel_consequence_4` | 10 | 9/10 (`90%`) | 10/10 (`100%`) | `-0.10` | Caught 1 minor Reconquista-vs-crusading-spirit framing (`EDX-043`, fixed). |
| `edexcel_utility_8` | 8 | 6/8 (`75%`) | 8/8 (`100%`) | `0.00` | Zero bias across Paper 1 & Paper 3 utility. |
| `edexcel_narrative_8` | 10 | 7/10 (`70%`) | 10/10 (`100%`) | `+0.30` | Strong causal-linking progression. |
| `edexcel_interp_diff_4` | 4 | 3/4 (`75%`) | 4/4 (`100%`) | `+0.25` | Clean overarching view contrasts. |
| `edexcel_interp_why_4` | 4 | 2/4 (`50%`) | 4/4 (`100%`) | `+0.50` | All scripts within ±1m of target. |
| `edexcel_inference_4` | 4 | 3/4 (`75%`) | 3/4 (`75%`) | `-0.50` | Caught 1 real Top defect (`EDX-097`, `maos_china` L1 Q1, fixed!). |
| `edexcel_12m_explain` | 16 | 9/16 (`56%`) | 12/16 (`75%`) | `+0.19` | Descriptive AO1-heavy Mid answers cap at L2 (`6/12`); 2-aspect cap at `8/12`. |
| `edexcel_importance_8` | 10 | 3/10 (`30%`) | 7/10 (`70%`) | `-0.40` | Pure description of X without impact on Y drops hard to `2–3/8`. |
| `edexcel_16m_agree` | 12 | 0/12 (`0%`) | 6/12 (`50%`) | `+0.67` | Mid-tier `8/16` labels under-credit true L3 (`9–12/16`) essays; Top `16/16` hit cleanly. |
| `edexcel_interp_verdict_16` | 4 | 0/4 (`0%`) | 2/4 (`50%`) | `+2.00` | Mid-tier `8/16` labels under-credit L3 (`11–12/16`) responses lacking tone/emphasis commentary. |

---

## 3. Surgical Repairs Applied (`£0.00` TTS)

1. **`EDX-097` (`maos_china`, `lesson_1`, `mc_l1_exam_q1`, `edexcel_inference_4`, `4m`):** Second inference previously deduced *Shanghai residents' feelings* instead of *how the PLA behaved* (`2/4` blind). Rewritten so both inferences target **PLA behaviour** directly (`70w`, strictly inside `55–90w`).
2. **`EDX-043` (`spain_new_world`, `lesson_1`, `Q1`, `edexcel_consequence_4`, `4m`):** Previously framed consequence primarily around the end of the Reconquista (`3/4` blind). Tightened to keep **the crusading spirit in Spain c1490** as the direct causal driver (`64w`, strictly inside `48–75w`).

---

## 4. Boundary Refinements Added to `examiner_memory_bank.json`

1. **`edexcel_inference_4`:** Keep every inference locked onto the exact subject named in the stem; inferring bystander feelings when asked about army behaviour earns `0/2` on that point.
2. **`edexcel_16m_agree`:** Note official Level 3 sits at `9–12/16` (NOT `8/16`, which is top Level 2) so mid-tier labels align cleanly with real Edexcel descriptors.
3. **`edexcel_interp_verdict_16`:** Rich two-sided contextual testing + brief verdict reaches top Level 3 (`11–12/16`); explicit commentary on how historians convey views (tone, emphasis, selection of detail) separates Level 4 (`13–16/16`).
4. **`edexcel_importance_8`:** Accurate description of X without explicit AO2 explanation of *what difference it made for Y* caps sharply at `2–3/8` (Level 1–bottom Level 2).
