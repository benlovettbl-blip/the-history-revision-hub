# Psychometric Reference: GCSE & IGCSE History MCQ Distractor Quality & Anti-Giveaway Standard

> **Scope:** Applies to all `43` live exam units (`11,868` MCQs across Edexcel `1HI0`, AQA `8145`, Edexcel `4HI1`, CIE `0470`, and OCR `J198`) and all future quiz generation across HistoryStep.  
> **Runtime note:** Frontend players (`quiz_zone.js`, `mobile_quiz_arena.js`, `diagnostic_benchmark.js`, `guided_reading.js`) already shuffle option order at runtime, and `0 / 11,868` explanations are missing. The remaining psychometric defect is **longest-option cueing + anachronistic/throwaway distractors**.

---

## 1. Evidence-Based Item-Writing Foundations

### Haladyna, Downing & Rodriguez (2002); Haladyna & Rodriguez (2013)
In their synthesis of 46 psychometric testing textbooks and empirical item-analysis studies, Haladyna et al. establish that **test-wise guessing cues** ("convergent/length cues") artificially inflate scores and destroy diagnostic validity:
1. **Homogeneous option length (Rule 21):** All four choices should be roughly equal in length, specificity, and lexical complexity. For 4-option MCQs, random chance predicts the correct answer is strictly longest **`~25%`** of the time (target band: **`20–35%`**, hard ceiling **`<= 38%`**; `answerLen / avgDistractorLen >= 1.5×` outliers **`<= 8%`**, `>= 1.8×` outliers **`<= 2`** per unit).
2. **Syntactic & grammatical parallelism (Rule 22):** Every distractor must match the stem's exact grammatical frame (verb tense, noun phrase vs clause, singular/plural, numeric units).
3. **Symmetrical glossing (clang & specificity cues):** Never put clarifying parentheticals `(e.g., villeins)` or extra qualifying clauses **only** on the keyed answer while distractors remain bare single words. Either add comparable precision to distractors or keep all four bare.
4. **Zero implausible or humorous distractors (Rule 24):** Nonsensical choices effectively turn a 4-option item into a 2-option guess, halving retrieval difficulty.

### Roediger & Marsh (2005); Butler & Roediger (2008); Roediger & Butler (2011)
Retrieval practice research confirms a crucial nuance for **revision** MCQs:
- **Plausible misconception distractors strengthen durable learning:** When pupils must discriminate between the correct answer and closely competing era-authentic misconceptions (swapped contemporary acts, rival leaders, reversed causal mechanisms, nearby dates), semantic memory is forced to refine the target representation.
- **Immediate corrective explanation neutralises negative lure effects:** Roediger & Butler (2011) show that feedback eliminates the risk of pupils encoding a wrong lure — and HistoryStep already carries **100% explanation coverage (`11,868 / 11,868`)**.
- **Anti-padding law:** Mechanically appending generic tails (`"in medieval England"`, `"during this period"`) satisfies length parity without adding cognitive discrimination. Every rewritten distractor **must** encode a real, plausible historical alternative from the same era and topic.

---

## 2. HistoryStep Hard Era-Lock & Anachronism Rules
Every distractor MUST sit within the historical window and institutional vocabulary of the question stem:
- **Pre-1440:** Zero `printed` books/handbooks, zero `muskets`/`rifles`, zero `Parliament` legislative supremacy analogies.
- **Pre-1721:** Zero `Prime Minister` (first modern PM: Walpole, 1721).
- **Pre-1750:** Zero `rifles`, `Sandhurst` (founded 1801/1812), `factories` (industrial mill system), `railways`.
- **Pre-1880:** Zero `aseptic wards` (post-Lister/Bergmann 1880s), `X-rays` (1895), `antibiotics`/`penicillin` (1928+).
- **Pre-1900:** Zero `radio`/`broadcasts`, `television`, `tanks`, `air raid`.
- **Pre-1945:** Zero `nuclear`/`atomic` weapons, `NHS` (1948), `UN` (1945), `NATO` (1949).
- **Pre-1960:** Zero `internet`, `computers` in everyday civic/medical contexts.

---

## 3. Verified 43-Unit Baseline at HEAD `1c1bb167a` (`11,868` MCQs)

| Tier | Criterion | Units |
|---|---|---|
| **Critical (12)** | `>= 1.5×` outliers `>= 40%` (or top overall skew) | `warfare_british_society` (`85.9%` / `70.5%`), `richard_and_john` (`80.8%` / `66.7%`), `aqa_conflict_asia` (`71.3%` / `59.6%`), `aqa_migration_empires` (`70.0%` / `57.8%`), `british_america` (`70.2%` / `57.1%`), `aqa_cold_war` (`71.7%` / `51.7%`), `aqa_elizabethan_england` (`75.4%` / `49.2%`), `aqa_power_people` (`69.7%` / `47.8%`), `aqa_norman_england` (`65.8%` / `45.8%`), `aqa_america_opportunity` (`67.1%` / `42.5%`), `maos_china` (`73.1%` / `41.9%`), `cie_20c_core` (`61.7%` / `41.7%`) |
| **High (8)** | `>= 1.5×` outliers `25–39.9%` | `aqa_conflict_ww1` (`58.3%` / `39.6%`), `spain_new_world` (`58.9%` / `37.5%`), `russia_soviet_union` (`70.0%` / `34.4%`), `cie_ww1` (`61.7%` / `30.0%`), `igcse_edexcel_ww1` (`52.9%` / `29.6%`), `igcse_edexcel_ussr` (`51.7%` / `27.9%`), `aqa_health_people` (`56.3%` / `25.9%`), `igcse_edexcel_cold_war` (`43.8%` / `25.4%`) |
| **Moderate (7)** | `>= 1.5×` outliers `8–24.9%` | `cie_germany` (`40.0%` / `17.5%`), `igcse_edexcel_germany` (`40.0%` / `17.5%`), `eee` (`40.0%` / `16.3%`), `igcse_edexcel_medicine` (`34.2%` / `15.8%`), `cie_russia` (`42.1%` / `12.5%`), `anglo_saxon_norman` (`31.3%` / `8.3%`), `henry_viii_ministers` (`25.8%` / `7.9%`) |
| **Healthy Benchmark (16)** | `strictLongest <= 38%` & `>= 1.5× < 8%` | `cme_new`, `ocr_alexander`, `aqa_conflict_interwar`, `igcse_edexcel_usa`, `weimar_nazi_germany`, `cie_usa`, `crime_punishment`, `gcse_cold_war`, `migrants_britain`, `edexcel_medicine`, `usa`, `ocr_foundations_of_rome`, `ocr_cleopatra`, `aqa_germany`, `american_west`, `ocr_persian_empire` |

*(Note: Wave 1 remediates `aqa_health_people`, `aqa_conflict_asia`, `warfare_british_society`, and `richard_and_john` — `1,240` MCQs — first, then locks every clean unit inside `scripts/audit_quiz_distractor_lengths.cjs --gate` wired into `npm run audit:health`.)*

---

## 4. Verification Command
```bash
node scripts/audit_quiz_distractor_lengths.cjs --unit=<unit_id> --strict
node scripts/audit_quiz_distractor_lengths.cjs --gate
```
