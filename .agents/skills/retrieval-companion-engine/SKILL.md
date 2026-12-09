---
name: Retrieval Companion Engine
description: Unified Generation-2 engine, design standard and automated print gate for all KS2, KS3 and GCSE Master Knowledge Retrieval Companions ("Quiz Packs") plus the 4 Edexcel Historic Environment packs — slim retrieval_selector-driven pupil booklets with tier-proportional writing space, spaced throwbacks, museum-grade covers, per-lesson QR codes to interactive Web Answer Keys, separate 8pt+ untruncated printable Answer Key PDFs, and pdf-parse page gates.
---

# Master Knowledge Retrieval Companion Engine (Gen-2, Dec 2026)

## Trigger
Activate whenever generating, modifying or auditing a Master Knowledge Retrieval Companion / Quiz Pack, any `public/units/<unit>/quiz_pack.html`, any `public/pdfs/*_retrieval_companion.pdf`, or after editing `lesson.quiz` in `data/<unit>.json`.

---

## 1. One Engine Only (Never Hand-Build a Companion)
- **Engine:** `scripts/lib/retrieval_companion_engine.cjs` · **CLI:** `scripts/generate_retrieval_companion.cjs` · **Presentation config:** `scripts/lib/retrieval_companion_units.cjs` (accent inks, Historic Environment splits, legacy PDF aliases).
- **Commands:**
  ```bash
  node scripts/generate_retrieval_companion.cjs <unit> [<unit> ...]   # unit + its Historic Environment pack
  node scripts/generate_retrieval_companion.cjs --all                  # all 52 units + 4 HE packs
  node scripts/generate_retrieval_companion.cjs <unit> --dry --preview=<dir> --all-pages   # compile + gate + PNGs, write nothing
  npm run audit:companions                                             # Gen-2 publishing gate
  ```
- **Single source of truth:** questions are read live from `data/<unit>.json` → `lesson.quiz` via `selectLessonRetrievalQuestions()` (`scripts/lib/retrieval_selector.cjs`, mirror of the live Do Now engine). Never hardcode `QUIZ_DATA`, index lists, or `stageQs.slice(0, 2)`.
- **Retired:** every `generate_*_retrieval_companion(s).cjs`, `generate_*_quiz_booklet.cjs`, the companion step inside `render_ks2_*_print_suite.cjs`, and the companion half of `compile_eee_weimar_companions_and_mastery.cjs` now refuse to run (`ALLOW_LEGACY_COMPANION=1` override exists only for archaeology). `generate_all_quiz_packs.cjs` skips every unit listed in `scripts/retrieval_companion_manifest.json`.
- **Outputs:** Slim pupil booklet `public/pdfs/<unit>_retrieval_companion.pdf` (+ alias copies) and `public/units/<unit>/quiz_pack.html` (+ `/units` mirror), standalone Printable Answer Key PDF `public/pdfs/<unit>_retrieval_answer_key.pdf`, Interactive Web Answer Key `public/units/<unit>/retrieval_answers.html` (or `public/units/<parent>/<outName>_answers.html` for Historic Environment packs), and the manifest entry (`pages`, `answerKeyPages`, `questions`, type floors).

## 2. Question Architecture (Agreed Pedagogy)
- **Per lesson:** GCSE & KS3 = 10 questions (7 Anchor/Causal + 3 Schema); KS2 = 5 (3 + 2). Cognitive ramp `▸` Core recall → `▸▸` Cause & consequence → `▸▸▸` Schema link, from `classifyRetrievalBand()`.
- **No exam-stem bending:** Q1–Q7 stay clean, stem-free recall and causation; transfer is carried by the `tier: "schema"` Schema Links. Exam-style practice lives in the Mastery Exam Pack / Workbook, never here.
- **Spaced throwbacks (GCSE + KS3):** from Lesson 2 onwards every lesson page ends with 2 `↺` throwback questions drawn from **unused** quiz items of earlier lessons in the same booklet (sources `i−2` and `⌊(i−3)/2⌋`), collision-checked with `hasRetrievalCollision()`. KS2 has none.
- **Tier-proportional writing space:** Anchor = 1 line, Causal = 2 lines, Schema = 3 lines (auto-fit may drop to 2). No forced `Fact:` / `Why:` labels. KS2 = 1 line facts, 2 lines for explain/think-deeper.
- **Zero giveaways:** no Key Term Vaults, no vocabulary banks or answer stems on question pages.

## 3. Page Architecture & Saddle-Stitch Planning
- **GCSE / KS3 Slim Pupil Booklet:** Cover → (Optional Page 2 Inside Front Cover: Course Map & Revision Notes — syllabus/enquiry roadmap + tricky dates/terms lined workspace) → 1 lesson per A4 page (with a per-lesson `19mm` QR code straight to `${answerWebUrl}#lesson-N`) → optional Brain-Dump free-recall pages → Outside Back Cover (Homework Passport on every booklet: 4-step routine, tiers, honesty code, progress ledger with page numbers & 3-question spot-check, compact re-test list on `<= 10`-lesson units, spacing schedule, and QR code to the Web Answer Key). Answer pages are never embedded inside the pupil booklet.
- `planSecondary()` picks the smallest multiple of 4 (`plan.inside` toggles whether Page 2 carries the Course Map & Revision Notes). Typical slim sizes: 12 lessons = 16p, 13 = 16p, 16 = 20p, 20 = 24p; KS3 5–6 lessons = 8p, 7 = 12p; HE packs 4 or 6 lessons = 8p.
- **KS2 Slim Pupil Booklet:** Cover (+ compact enquiry tracker on 6-enquiry packs) → 2 enquiries per question page → bottom `.k2-qr-strip` on `p.4` (6 enquiries) or Outside Back Cover Homework Passport (`11` enquiries, `ks2_ww2`). 6 enquiries = 4p (1 A3 sheet), 11 = 8p.
- **Separate Answer Key Outputs (Every Unit):**
  1. **Interactive Web Answer Key (`retrieval_answers.html` / `<outName>_answers.html`):** Standalone BDA-friendly (`#fbf9f4` cream, `16px–19px`) mobile + smartboard page with `Tap to reveal answer` controls, `Reveal All (Board Mode)`, `A+ Larger Text`, `#lesson-N` auto-scroll/highlight from QR codes, link to the printable Answer Key PDF, and `← Back to Unit`.
  2. **Printable Answer Key PDF (`*_retrieval_answer_key.pdf`):** Standalone uncut `>= 8pt` A4 reference sheets (2 lessons/page GCSE & KS3; 3 enquiries/page KS2) for laminated classroom sets or families without devices.
- **Historic Environment packs** (`crime_punishment_whitechapel`, `edexcel_medicine_western_front`, `migrants_britain_notting_hill`, `warfare_british_society_london_ww2`): Key Topic 5 lessons only; main companion covers KT1–4. HE cover uses the first KT5 lesson banner + its caption.

## 4. Museum-Grade Cover Standard
Masthead band (unit accent ink + gold rule) → eyebrow (board + full spec code, e.g. `AQA 8145/1A/B`, `Pearson Edexcel 1HI0/P5`, `OCR J198/01-A`) → Playfair title (auto-fit, balanced) → full-bleed dark museum mat with the unit cover image at its **true aspect ratio** (`object-fit: contain`, never cropped) + Lora caption → "The big question" → Key Topic strip (GCSE, when space allows) → stats band (lessons, questions, tier pips, pages) → Name / Class / Teacher → QR + white-label `data-department-name` / `.school-brand-target` + "2026 Edition".

## 5. Typography Floors & Auto-Fit (Enforced at Compile)
- Every page is fitted inside Chromium by stepping down discrete levels (`FIT_LEVELS`) until the body fits; the build **fails** if any page still overflows.
- **Floors:** questions ≥ 9pt (KS2 ≥ 9.5pt), Printable Answer Key PDF ≥ 8pt (KS2 ≥ 9pt), ruled pitch ≥ 7.4mm (KS2 ≥ 7.1mm). Answers and explanations are **never truncated** (no `truncateClean`, no `…`). Explanations print for causal + schema items; anchors and throwbacks print the answer only.
- Mirrored saddle-stitch margins (16mm spine / 12mm outer), `@page { margin: 0 }`, last page `break-after: avoid`, rows/cards `break-inside: avoid`.

## 6. Mandatory Gates
1. Compile-time: DOM overflow = 0, `pdf-parse` slim page count === plan and % 4 === 0, Answer Key PDF `pdf-parse` pages === compiled AK pages, no `netlify.app`, no school name, no "Key Term Vault".
2. `npm run audit:companions` — coverage of every quiz-bearing unit + 4 HE packs, physical slim & Answer Key PDF pages vs manifest, stage budgets (KS2 4–8p, KS3 8–12p, GCSE 8–24p), type floors, no `…`, no "Hinge" labels, slim HTML & Interactive Web Answer Key HTML present, freshness warning if `data/<unit>.json` is newer than its PDF.
3. `node scripts/verify_sanitization.cjs` before committing.
4. After editing any `lesson.quiz`, recompile that unit: `node scripts/generate_retrieval_companion.cjs <unit>`.
