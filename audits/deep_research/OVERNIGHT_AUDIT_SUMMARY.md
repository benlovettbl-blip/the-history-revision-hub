# Overnight Gemini Deep Research Curriculum & Assessment Audit Summary

**Completed:** 6 December 2026 (UTC)
**Scope:** 24 active GCSE exam-board units (`13` Pearson Edexcel 1HI0, `4` OCR Ancient History J198, `7` AQA 8145)
**Excluded (Untouched):** `edexcel_medicine` (active parallel session — excluded across all edits, builds, PDFs, TTS, and git staging)

---

## 1. Deep Research Automation & Cost Summary

- **Automation Script:** [`scripts/run_deep_research_audit.cjs`](../../scripts/run_deep_research_audit.cjs) (plus [`scripts/audit_deep_research_gaps.cjs`](../../scripts/audit_deep_research_gaps.cjs))
- **Reports Generated:** `24 / 24` specification & examiner-report audit briefs saved under [`audits/deep_research/`](./)
- **Total Corpus Output:** `117,493` words across `12,348,829` API tokens (`12,332s` cumulative agent runtime executed in parallel waves)
- **Total Estimated API Cost:** **`$35.67–$49.49` USD** across the 23 metered runs (Note: the opening pilot report for `crime_punishment` logged `$0.00` in its metadata header).

---

## 2. Shared Platform, Exam Hub & UI Assessment Fixes

Across [`src/engine/lesson_renderer.js`](../../src/engine/lesson_renderer.js), [`src/engine/lesson_exam_practice_panel.js`](../../src/engine/lesson_exam_practice_panel.js), [`src/engine/lesson_renderer_helpers.js`](../../src/engine/lesson_renderer_helpers.js), [`src/engine/mobile_exam_adapter.js`](../../src/engine/mobile_exam_adapter.js), [`src/mobile_exam_trainer.js`](../../src/mobile_exam_trainer.js), [`src/exam_practice_zone.js`](../../src/exam_practice_zone.js), and [`src/gcse_exam_spec_hub.js`](../../src/gcse_exam_spec_hub.js):

- **AQA Holistic Levels-of-Response & Stimulus Compliance:** Removed artificial sub-mark breakdowns (`[2m]`/`[3m]`/`[4m]`/`[5m]`/`[7m]`) across Q2/Q3/Q5/Q6/12m Utility/16m essays; replaced Edexcel's `"You must also use information of your own."` prompt with AQA's `"Explain your answer with reference to BOTH bullet points:"`; enabled `tier_20m` fallbacks alongside `tier_10m` / `tier_16m` / `tier_8m`; added `Interpretation A/B` + `qObj.source_stimuli` parsing in Mobile Exam Trainer.
- **Period/Factor Rule Alignment:** Replaced rigid `3+ eras` / `3-factor` quotas with **`2+ chronological eras`** on Health & People and **`alternative factor(s) in depth`** across AQA factor essays; enforced **effects-not-causes** framing for `aqa_in_what_ways_8` (America Q5); preserved 2027/2028/2029 Historic Environment alerts for Elizabethan & Norman units.

---

## 3. Specification, Fact & Assessment Fixes by Exam Board

### A. Pearson Edexcel GCSE History (1HI0) — 13 Units Audited & Verified
Units: `crime_punishment`, `gcse_cold_war`, `cme_new`, `eee`, `weimar_nazi_germany`, `warfare_british_society`, `usa`, `migrants_britain`, `anglo_saxon_norman`, `richard_and_john`, `american_west`, `henry_viii_ministers`, `russia_soviet_union`.

- **Specification Word-Lock & Fact Fixes:** Closed KT terminology, chronological boundaries, and specification phrasing across narratives, Visual Story Sheets, Stage Spotlight answers, Teacher Guidance sidecars, and Mock Banks. Recompiled updated workbooks, mark schemes, teacher guides, mastery packs, retrieval companions, and standalone mock PDFs for `richard_and_john`, `henry_viii_ministers`, `anglo_saxon_norman`, `american_west`, `migrants_britain`, `cme_new`, `russia_soviet_union`, `usa`, and `weimar_nazi_germany`.
- **Verification:** `0` Stage/Block order mismatches, `0` narrative-question answerability errors, `0` readability violations, `0` vocab parity errors, `CLEAN` plain-English language checks across all 13 units.

### B. OCR GCSE Ancient History (J198) — 4 Units Audited & Verified
Units: `ocr_persian_empire`, `ocr_alexander`, `ocr_foundations_of_rome`, `ocr_cleopatra`.

- Fixed `ocr_cleopatra` L12.4 sentence 4 across both `block.content` and `block.text`, aligned all 4 units to `0` readability violations, synced Do Now mirrors, vocab parity (`0` errors), Stage Question prose hashes, and recompiled all 12 OCR PDFs (`scheme_of_work`, `revision_guide`, `mastery_pack` across all 4 units via `compile_ocr_sow_revision_mastery.cjs`) plus standalone Cleopatra workbook mark schemes.
- **Spec Word-Lock:** `0` Narrative KT gaps & `0` Infographic KT gaps across all 4 units.

### C. AQA GCSE History (8145) — 7 Units Audited & Verified
Units: `aqa_germany`, `aqa_conflict_interwar`, `aqa_cold_war`, `aqa_health_people`, `aqa_elizabethan_england`, `aqa_america_opportunity`, `aqa_norman_england`.

- **`aqa_germany` (8145/1A/B):** Added `Flottenpolitik`, Navy Laws (1898/1900), `Reinhardt Programme`, `"invisible unemployment"`, `(SdA)`, `Lebensborn`, Heydrich's `SD`/informers, Q1–Q3/Q6 examiner tips, Level 1 mastery ladders, and cleaned Tier-2 bloat/bold caps. Recompiled Mastery Pack (48p).
- **`aqa_conflict_interwar` (8145/1B/B):** Corrected 10 Jan 1920 Versailles entry & Keynes 1919/1921 reparations chronology, refined non-aggression pact wording, removed fixed factor quotas, updated L3 Q4 tips, closed 15 infographic takeaway spec words (`0` Narrative & `0` Infographic KT gaps), fixed Cover Legibility (`>= 7.5pt` front/back cover) & Q4 back-cover phrasing, and recompiled Mastery Pack + 32p Pupil Workbook (`0px` overflow).
- **`aqa_cold_war` (8145/1B/C):** Fixed `July–August 1945` Potsdam caption, replaced L1 `do_now` with pre-1945 context, confined L6 strictly to `1954–63` (including `quick_story_cinema`), removed rigid factor quotas, added Level 1 mastery ladders, cleaned stale `lesson_undefined_visual_story.html` / manifest URLs, and recompiled Mastery Pack (48p) & 32p Workbook (`0px` overflow). Passed `audit_aqa_cold_war_gates.cjs` Gates 1–11 (`0` errors; Gate 12 only flags intentional cross-unit edits in `gcse_cold_war` and `eee`).
- **`aqa_health_people` (8145/2A/A):** Corrected KT3.1/KT3.2 alignment, updated Q4 metadata to `aqa_factors_16_spag` (`spag_marks: 4`, `targetMins: 25`), fixed Q3 similarity stems (`2+ eras`) & Mock 2 medieval-vs-19thC comparison, added `Bald's Leechbook`, `trepanning`, Black Death (`around 40%`), lesson-specific 2022–26 misconceptions, Level 1 mastery ladders, fixed `>= 7.5pt` front/back Cover Legibility on all 4 Era Workbooks, and passed `audit_aqa_health_people_gates.cjs` (all 11 gates & 23 PDFs `exit 0`).
- **`aqa_elizabethan_england` (8145/2B/C):** Fixed Parma (`17,000`), `Northern Earls`, Globe haul wording, `leases in reversion`/`Richard Burbage`/`hyperinflation`/`undeserving`/`vagabondage`, `c1568–1603` ranges, Q1/Q3 Level 2 caps, 7 missing 2024–26 examiner red flags, KT4 infographic spec words (`0` KT gaps), and recompiled Mastery Pack (47p), 32p Pupil Workbook, and 28p Master Textbook (+ KT1/KT2/KT3).
- **`aqa_america_opportunity` (8145/1A/D):** Added `uneven prosperity`, `agricultural overproduction`, `Harlem Renaissance`, `buying 'on the margin'`, `Diane Nash`, `Women's Liberation Movement`, divorce `doubling`, Model T `$295`, `600,000 across the 1920s`, `J. Edgar Hoover`; enforced Q5 `"Explain your answer."` effects-not-causes, Q3/Q6 Level 2 caps, Q4 point-marked labels, Sacco/Vanzetti date trim; cleaned `disenfranchised`/`statutory apartheid`; recompiled Mastery Pack, Workbook, Mark Schemes, and 28p Master Textbook (+ KT1/KT2/KT3).
- **`aqa_norman_england` (8145/2B/A):** Clarified Castle Acre Priory patronage (William de Warenne I & Gundrada -> William de Warenne II), reconciled Stamford Bridge (`~190 miles` N) & Hastings return (`~250 miles` S) march distances across KT1/sidecars/GIS/HE-2027/textbook/markschemes/mastery, fixed `1060 -> 1066` rural continuity typo, added `21 new towns`, `secular clergy` vs `regular clergy`, and `William of St Calais` (1088 secular trial), added Level 1 ladders + Level 2 (`max 4/8`) caps across Q1–Q3, expanded 2024–26 misconceptions, replaced Tier-2 `"Fiscal"` -> `"Tax"`, fixed 3 timeline `shortTitle`s, recompiled Mastery Pack, Mark Schemes, 28p + KT1–3 Textbooks & GIS SVGs, and passed `audit_aqa_norman_england_gates.cjs` (all 11 gates & 20 PDFs `exit 0`).

---

## 4. Studio Audio (TTS) & Cloudflare R2 Sync Status

- **`crime_punishment`:** Full Studio TTS completed and synced to Cloudflare R2 (`media.historyrevisionhub.co.uk`).
- **`gcse_cold_war`:** Reused `58/60` matched narrative block hashes; synthesized `3` updated Visual Story Sheet clips (`l01_s1.mp3`, `l01_s2.mp3`, `l01_s3.mp3`) via `--realtime` before hitting **Tier 1 daily API quota exhaustion on `gemini-3.8-flash-lite-tts` (`100 requests per day`, reset ~6h39m)**.
- **Cloudflare R2 Upload:** `npm run sync:audio:r2` succeeded cleanly (`9,608` scanned files, `3` newly uploaded (`0.2 MB`), `9,605` unchanged/skipped, `0` failed).
- **Zero Broken Audio Live:** Existing R2 `.mp3` assets remain intact and live for every lesson and sheet. To synthesize remaining prose/sheet audio deltas via the Batch API (which bypasses the 100-RPD realtime cap) once ready, run:
  ```powershell
  foreach ($u in @('gcse_cold_war','cme_new','eee','weimar_nazi_germany','warfare_british_society','usa','migrants_britain','anglo_saxon_norman','richard_and_john','american_west','henry_viii_ministers','russia_soviet_union','ocr_persian_empire','ocr_alexander','ocr_foundations_of_rome','ocr_cleopatra','aqa_germany','aqa_conflict_interwar','aqa_cold_war','aqa_health_people','aqa_elizabethan_england','aqa_america_opportunity','aqa_norman_england')) {
    node scripts/sync_unit_studio_media.mjs $u --skip-r2
  }
  npm run sync:audio:r2
  ```

---

## 5. Final Global Verification Gate Results (Run After All Edits)

| Gate / Build Check | Result | Observed Output Summary |
| :--- | :--- | :--- |
| `node scripts/build_database.cjs` | ✅ **PASS (`exit 0`)** | Built `database.json` (`51` keys) + `database_index.json` (`49` units, including `weimar_nazi_germany`) |
| `node scripts/verify_sanitization.cjs` | ✅ **PASS (`exit 0`)** | `24,439` files inspected, `0` school/commercial-neutrality violations |
| `node scripts/verify_images.cjs` | ✅ **PASS (`exit 0`)** | Zero broken pages, zero AI images, zero intra-lesson duplicates |
| `node scripts/verify_asset_paths.cjs` | ✅ **PASS (`exit 0`)** | All database asset paths verified against `public/` |
| `npm run audit:stages` | ✅ **PASS (`exit 0`)** | `0` Stage/Block inconsistencies; `49` units / `2,366` stages (`0` errors, `0` warnings); Spotlight `0` stale hashes |
| `npm run build` (`vite build`) | ✅ **PASS (`exit 0`)** | Built in `40.14s`; `10,158` public assets; `49` course pages, `504` lesson pages, `706` sitemap URLs; `10,973` dist files (< 20k Cloudflare cap, `0` >= 25 MiB) |
| `node scripts/verify_unit_freshness.cjs` | ⚠️ **24/24 Audited Units Clean (`0` issues)** | `0` issues on all `24` audited GCSE units; exits `1` only due to `10` pre-existing untouched non-GCSE items (`great_war_part2` & 5 `ks2_*` units excluded from this push) |
