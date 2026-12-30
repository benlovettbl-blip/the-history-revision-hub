---
name: New Unit Master Engine
description: Canonical end-to-end blueprint, Key-Stage feature matrix, single-template lock, registry checklist, and 4-wave build gate for authoring any brand-new unit across KS1, KS2, KS3, GCSE, IGCSE, or A-Level (KS5) on HistoryStep.
---

# New Unit Master Engine (KS1–KS5 Canonical Blueprint)

## Trigger
Activate this skill whenever creating, scaffolding, planning, or scoping a **brand-new curriculum unit** across Key Stage 1, Key Stage 2, Key Stage 3, GCSE (Edexcel `1HI0`, AQA `8145`, OCR `J198`), IGCSE (Cambridge CIE `0470`, Edexcel `4HI1`), or A-Level (KS5).

> **Zero Legacy Drift:** Never improvise a unit structure from memory or pick an archived workbook template. Follow this single master matrix, delegate pillar details to the linked specialist skills, and run `node scripts/audit_new_unit_completeness.cjs <unit_id>` before declaring any unit finished.

---

## 1. Step-0 Pre-Flight & Classroom Freeze Guard

1. **Check Classroom Freeze List FIRST:** Read `.agents/classroom_freeze.json`. Never rewrite prose, regenerate paid TTS audio, or recompile printed workbooks/textbooks for any unit marked `FROZEN_TEACHING_NOW` until the user explicitly lifts the freeze after teaching ends.
2. **Exam Specification Registration (GCSE / IGCSE / OCR / A-Level):**
   - Register verbatim exam-board specification JSON in `public/data/specifications/` and map the `<unit_id>` in `data/specifications/spec_unit_registry.json` **before** drafting Lesson 1.
   - **Official Board PDF & Format Lock:** Before writing any config, assembler, or `public/data/specifications/<spec>.json`, verify the exact official option code (e.g., Pearson `4HI1/02 Option A3` vs `A4`), syllabus year, current paper tariffs (including recent syllabus reforms like post-2024 Cambridge `0470` Paper 4 `15m + 25m`), and real 2018–2025+ past-paper stimuli against official board publications — never hand-type option codes or spec bullets from memory.
   - Verify board question stems, mark-scheme bands, and examiner rules already exist in `data/calibration/examiner_memory_bank.json` and `src/engine/stage5_board_configs.js`.
3. **New Exam Board or A-Level (KS5) One-Time Foundation Gate:**
   - **If building a brand-new board (e.g. Eduqas, OCR B) or the first A-Level (KS5) unit:** pause and build the reusable Stage-0 foundation **once** before drafting Unit 1:
     - Deep Research + official examiner reports → add board/level rules (e.g. `alevel_stems`) to `data/calibration/examiner_memory_bank.json` and `src/engine/stage5_board_configs.js`.
     - Essay, extract, and historiography engine (plus KS5 home/navigation portal tab for A-Level).
     - **A-Level Trio Lens & Budget:** Define KS5 Trio lenses (`causation`, `breadth_change`, `interpretation` / `significance`) where `OR ARGUE:` and `Going Deeper` contrast named historians/interpretations (`AO3`), with a roomier **`90–120s`** vertical Recap budget.
     - **Canonical Route Lock:** Always register and read live unit slugs from `src/data/seo_routes.js` (e.g. `/alevel-.../`) so QR codes and YouTube links never drift to guessed short slugs.
     - Dedicated single canonical Textbook & Pupil Workbook print template for that stage.
   - Once Unit 1's foundation is live, Units 2+ follow the standard 5-wave flow below.

---

## 2. One Canonical Print & Workbook Standard per Key Stage

Every **new** unit (and every **future upgrade** once a Classroom Freeze lifts) uses **exactly ONE** canonical workbook and textbook engine for its Key Stage:

| Key Stage | Canonical Workbook Engine (New Units & Upgrades) | Canonical Textbook Engine | Companion Skill(s) |
| :--- | :--- | :--- | :--- |
| **KS1 (Years 1–2)** | `scripts/components/render_ks1_unit_suite.cjs` (8p Floorbook & Topic-Book Pack + editable `.pptx`) | `render_ks1_unit_suite.cjs` (16p Shared Reading-Corner Storybook) | `ks1-primary-history-engine/SKILL.md` |
| **KS2 (Years 3–6)** | 2-Tab Workbook Tasks (`scripts/build_ks2_workbook_tasks_data.cjs` + `audit_ks2_workbook_tasks.cjs`) | `scripts/render_ks2_illustrated_textbook.cjs` (v4 Illustrated Textbook) | `ks2-classroom-textbook-engine/SKILL.md` |
| **KS3 (Years 7–9)** | **Core KS3 Edition v2 ONLY** — `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`, 16–20p facing spreads, All-5-at-Top Lesson Notes Verso, 8-family monochrome Recto mirrored in `public/data/ks3_scaffolding/<unit>.json`, Unexpected Museum Finale, v3 Editorial Back Cover) | `scripts/compile_master_textbook.cjs` (Full-Colour Master Textbook via `master_textbook_registry.cjs`) | `ks3-publishing-engine/SKILL.md`, `ks3-classroom-textbook-engine/SKILL.md`, `pupil-workbook-engine/SKILL.md` |
| **GCSE / IGCSE / OCR** | **Dec 2026 Gold Standard** — `scripts/components/render_gcse_open_verso.cjs` (All-5-at-Top Open `8.5mm` Verso) + board-specific right pages + `scripts/components/render_gcse_editorial_back_cover.cjs` + Page-Matched Mark Schemes | `scripts/compile_master_textbook.cjs` (28p Master + Era/KT Textbooks via `master_textbook_registry.cjs`) | `gcse-classroom-textbook-engine/SKILL.md`, `pupil-workbook-engine/SKILL.md`, `exam-specification-word-lock-engine/SKILL.md` |
| **A-Level (KS5)** | Dedicated KS5 workbook template (design once before A-Level Unit 1) | Dedicated KS5 reader/textbook template (design once before A-Level Unit 1) | New KS5 skill to be authored alongside Unit 1 |

> **Quarantined Legacy Templates (NEVER Use for New Units):**
> - **KS3 Legacy Boxed Spine (Template A)** and **KS3 Legacy 4-Page-Per-Enquiry Cornell (Template C)** are preserved **solely** for existing/frozen units (`medieval_england`, `monarchy_religion_power`, `great_war_part2`) until their freezes lift and they upgrade to Core KS3 Edition v2.
> - **`the_shoah` 36-Page Witness Edition (Template B)** is a one-off solemn bespoke exception (zero gamified Thinking Labs) and must never be copied for general KS3 units.
> - Deprecated monoliths (`scripts/generate_pupil_workbooks.cjs`, `scripts/generate_textbooks.cjs`) are permanently banned.

---

## 3. Key-Stage Feature Matrix (Mandatory Core vs Opt-In Add-Ons)

### Tier 1 — Mandatory Core (Must Ship & Pass `audit_new_unit_completeness.cjs`)

**A. Canonical Data & Sidecars**

| Asset / Path | KS1 | KS2 | KS3 (Core v2) | GCSE / IGCSE / OCR | A-Level (KS5) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `data/<unit>.json` + `units/<unit>/data.js` + `public/data/<unit>.json` (via `build_database.cjs`) | ✅ | ✅ | ✅ | ✅ | ✅ |
| `data/glossary/<unit>.json` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `data/teacher_guidance/<unit>.json` **AND mirrored** `public/data/teacher_guidance/<unit>.json` | Dedicated JS | Dedicated JS | ✅ | ✅ | ✅ |
| `public/data/timelines/<unit>.json` (Living Timeline) | ✅ | ✅ | ✅ | ✅ | ✅ |
| `public/data/mindmaps/<unit>.json` | — | ✅ | ✅ | ✅ | ✅ |
| `public/data/stage_answers/<unit>.json` (Classroom Spotlight) | — | ✅ | ✅ | ✅ | ✅ |
| `public/data/spec_trees/<unit>.json` | — | — | — | ✅ | ✅ |
| `public/data/ks3_scaffolding/<unit>.json` (Interactive Workbook Scaffolding) | — | — | ✅ | — | — |
| 7-layout `concept_widget` inside `narrative_blocks` (12-char `verify_unit_freshness.cjs` `prose_hash`) | — | — | ✅ | ✅ | ✅ |
| `data/literary_companions/<unit>.json` + R2 `audio/reading/<unit>/` (`literary-companion-engine`) | — | ✅ | ✅ | — | — |
| `src/engine/mock_exam_bank_<unit>.js` + loader in `src/engine/mock_exam_bank_data.js` | — | — | — | ✅ | ✅ |
| Root `teacher_notes`, `do_now`, 20-Q `quiz` (`auto-quiz-generator`), `vocab` + cloze (`auto-vocab-generator`) | Age-cal. | ✅ | ✅ | ✅ | ✅ |
| Verbatim spec JSON + `data/specifications/spec_unit_registry.json` | — | — | — | ✅ | ✅ |
| Retrieval Companion ("Quiz Pack") + Answer Key PDFs (`retrieval-companion-engine`) | — | ✅ | ✅ | ✅ | ✅ |

**B. Required Frontend, Media & Build Registries**
Every new unit MUST be registered in all of these before completion:
1. `src/data/unit_titles.js` (`UNIT_TITLE_REGISTRY`)
2. `src/data/seo_routes.js` (`SEO_UNIT_ROUTES`)
3. `src/data/unit_resources_catalog.js` (`UNIT_RESOURCES_CATALOG` — every `pdfUrl` verified local or in R2)
4. `src/unit_synopses.js` (`unitSynopses`)
5. `src/scheme_of_work_data.js` (`SCHEMES_OF_WORK_DATA` — KS2, KS3, GCSE, IGCSE, OCR, A-Level)
6. `src/verified_pdf_manifest.js` (`VERIFIED_PDFS`)
7. `scripts/studio_voice_registry.mjs` (`UNIT_VOICE_ASSIGNMENTS`)
8. `scripts/master_rights_database.json` (100% Eyes-First commercial-cleared visuals + `generate_rights_register_pdf.cjs`)
9. `scripts/retrieval_companion_manifest.json` (KS2+)
10. `scripts/components/master_textbook_registry.cjs` (Full-Colour Textbook registration)
11. `data/r2_audio_sync_manifest.json` (`npm run sync:audio:r2`) & `data/r2_pdfs_sync_manifest.json` (`npm run sync:pdfs:r2`)
12. **Public `/schools/` Catalogue Count Sync (Unit #76+):** Whenever adding a new live course, refresh totals in `src/schools_showcase.js`, `vite.config.js` prerender, and `scripts/generate_schools_pdfs.cjs` so public course/lesson/PDF counts never go stale.

**C. Stage-Aware Deep-Wiring Registries (`DW:` Scorecard — Zero False Alarms)**
Not every deep registry applies to every Key Stage. `scripts/audit_new_unit_completeness.cjs` checks ONLY the registries relevant to the unit's stage:

| Deep Registry | Applies To | Notes / Auto-Match |
| :--- | :--- | :--- |
| `src/people_v2_data.js` | All except KS1 | Add to `GCSE_UNIT_IDS` for GCSE; `alevel_` auto-matches |
| `src/data/iconic_lesson_visuals.js` | All except KS1 | 1-to-1 lesson `cardImage` + `cardPosition` |
| `src/engine/workbook_page_map.json` | All except KS1 | Exact workbook PDF page counts per KT/lesson |
| `scripts/generate_rights_register_pdf.cjs` (bibliography loop) | KS3, GCSE, IGCSE, A-Level | Generates `<unit>_source_bibliography.pdf` |
| `src/data/catch_the_ai_lesson_map.js` (via `audit_catch_the_ai.cjs`) | KS3, GCSE, IGCSE, A-Level | Author 2–4 grounded cases in `public/data/catch_the_ai_cases.json` |
| `scripts/build_cross_archive_index.mjs` | KS3, GCSE, IGCSE, A-Level | Register `{ study_type, start, end, span }` & rebuild embeddings |
| `src/engine/arena_corners_registry.js` | KS2, KS3, GCSE, IGCSE | 4-corner debate packs (`src/engine/arena_corners/<unit>.js`) |
| `src/engine/arena_standoff_registry.js` | KS2, KS3, GCSE, IGCSE | Historiographical/Causal duels on sensitive topics (zero perpetrator roleplay) |
| `src/engine/causal_bridge_engine.js` | GCSE, OCR, A-Level | Register sensitivity level + unit card |
| `src/engine/narrative_annotator.js` (`isGcseDossierUnit`) | GCSE, IGCSE, A-Level | Auto-matches `aqa_`, `ocr_`, `igcse_`, `cie_`, `eduqas_`, `alevel_` prefixes |
| `scripts/build_mock_review_question_index.cjs` & `src/mock_review_studio.js` | Edexcel GCSE `1HI0` only | Add `{ unitId, slot, code, specFile, isThematic }` + rebuild shards; set `hasFullUnit: true` & blueprint slot map |
| `mock_exams` array in `data/<unit>.json` (+ `public/data/`, `units/<unit>/data.js`) | Exam units with mocks | Never leave `mock_exams: []` when mock HTML/PDFs exist |
| `scripts/sync_unit.cjs`, `src/engine/workbook_timeline_data.js`, `src/curriculum_strands.cjs` | Custom-renderer / strand units | Only when unit uses bespoke workbook scripts or thematic strands |

### Tier 2 — Flagship & Active-Rollout Add-Ons (Tick Yes / No at Step 0)

| Add-On Feature | Current Scope | Canonical Path / Skill |
| :--- | :--- | :--- |
| **1-Min Revision Trio** *(Recaps + Pack PDF + A5 Cards PDF + Shorts)* | GCSE / A-Level *(mandatory on new GCSE units; rolling out across existing)* | `rapid-revision-trio-engine/SKILL.md` (`data/rapid_recap/<unit>.json`, `card_backs_<unit>.json`, `public/data/rapid_recap/<unit>.json`, `public/pdfs/<unit>_1min_revision_pack.pdf` & `_cards.pdf`, 7-file wiring checklist, `audit_rapid_recap_quality.mjs --unit=<unit> --require-backs`) |
| **Cinema Quick Stories** | KS2 / KS3 / GCSE / IGCSE | `cinema-quick-story-engine/SKILL.md` (`public/data/quick_story_cinema/<unit>.json`) |
| **Guided Source Tours** | KS2 / KS3 / GCSE / IGCSE | `guided-source-tour-engine/SKILL.md` (`public/data/source_tours/<unit>.json`) |
| **Step Into Interactive Places** | Selected flagship units | `step-into-engine/SKILL.md` (`src/data/step_into_catalog.js`) |
| **Unexpected Museum** | KS2 / KS3 / selected GCSE | `src/data/museum_v2/units/<unit>.js` + `src/data/unit_relics.js` (`npm run audit:museum-hypotheses`) |
| **OCR Ancient Atlas Tours** | OCR `J198` Ancient History | `ocr-ancient-atlas-tour-engine/SKILL.md` (`public/data/ocr_atlas_tours/<unit>.json`) |
| **AQA Rotating Historic Environments** | AQA `8145` Elizabeth / Norman | `public/data/aqa_historic_environments/` |
| **Arena Standoffs & Corners** | Selected KS3 / GCSE / IGCSE | `src/engine/arena_standoff_registry.js`, `src/engine/arena_corners_registry.js` |
| **Dual-Perspective Hero Diptych** | Dual-axis flagship enquiries | `src/data/unit_hero_diptychs.js` |

> **Anti-Drift Rule:** Whenever a brand-new platform feature ships in future, add its 1-line entry to this Feature Matrix **and** its presence check to `scripts/audit_new_unit_completeness.cjs` in the same pull request/commit.

---

## 4. 4-Wave Execution Order (Protects TTS Spend & Build Minutes)

Never jump straight to TTS or PDF compiles before prose and images are locked.

1. **Wave 1 — Spec Lock, Prose & Eyes-First Visuals:**
   - Verify `.agents/classroom_freeze.json` + spec registration + board calibration bank.
   - Author 1-to-1 `narrative_blocks` / `workbook_stages` / `causal_domino_spine`, Cold Opens, `concept_widget` organisers, Layer 3 Sources A–E (with multi-perspective balance on empire/conflict/migration units), Do Nows, 20-Q Quizzes, Vocab, Glossary, Exam Practice models, and Teacher Notes.
   - Source **100% commercial-cleared archival images** (zero AI images), inspect every asset via `read_file` before captioning, and log all items in `scripts/master_rights_database.json`.
2. **Wave 2 — Deep Content & Answerability Gates (Lock Prose BEFORE Paid TTS):**
   - `node scripts/audit_readability.cjs <unit_id> --strict --language-strict`
   - `node scripts/audit_narrative_craft.cjs <unit_id> --strict` *(minimum block floor, `.text === .content`, zero `"Why...?"` openers, zero present-tense/colloquial slips, zero verbless slogan/imperative/figurative-compression clichés, opener-cadence & primary-quote diversity; ban blind word-chopping `polish_*.cjs` scripts; keep KS3 `65–105w` cap [Block 5 `<= 120w`] and cold-read every Stage 5 synthesis block aloud for literal plain-English clarity before TTS)*
   - `node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --strict` *(exam units)*
   - `node scripts/audit_model_calibration.cjs <unit_id> --strict` *(KS3 + exam units)*
   - `node scripts/audit_narrative_question_answerability.cjs <unit_id> --strict`
   - `node scripts/verify_curriculum_facts.cjs <unit_id>` & `node scripts/verify_images.cjs --unit=<unit_id>` & `npm run audit:provenance`
   - **Wave-2 Anti-Bug Quality Gates (Permanent Rules):**
     - **Zero Script-Sliced Spotlights:** Author every `public/data/stage_answers/<unit_id>.json` stage in plain English (no sliced sentence fragments, no generic `→ key turning point / shaped next step / lasting impact` tails, no repeated `watch_out` boilerplate, zero `()`). Enforce with `node scripts/sync_spotlight_stage_answers.cjs <unit_id> --audit`.
     - **Anti-Cloning & Structural Hygiene Gate (`audit_unit_hygiene.cjs`):** Never assemble an exam-board unit by blind regex-swapping donor lessons from another board without a Key-Topic-by-Key-Topic spec diff. Before paid TTS, run `node scripts/audit_unit_hygiene.cjs <unit_id> --strict` to catch cross-lesson duplication (`>= 35%` trigram overlap), repeated generic full-course date headings, thin `< 55w` stubs, and option-code drift against the spec JSON.
     - **Pre-TTS Past-Paper Stress Test:** Run Step 7 of `exam-specification-word-lock-engine/SKILL.md` *before* first Studio TTS on any new exam-board unit — passing keyword-only `spec-word-lock` (`0` gaps) never guarantees real past-paper readiness.
     - **Source Body Parity (`content === text`):** App renderers read `source.content || source.text`. Always set `source.content === source.text` on Layer 3 sources so full quotes are never hidden behind title stubs; enforce with `node scripts/lint_source_fidelity.cjs <unit_id>`.
     - **Inline Stage-Embedded Sources (Zero Empty `sources: []` Shadowing):** Never emit placeholder `"sources": []` on `narrative_blocks` when Layer 3 sources use root `lesson.sources[].target_stage` (omitting `block.sources` matches `spain_new_world` / `british_america` cleanly), keep `1–2` sources per stage (unlocking the 2-source Side-by-Side Compare bar), and during Wave-2 Open-Drawer Browser QA explicitly assert **zero** `.further-primary-sources-section` bottom dump on lessons whose sources all carry `target_stage`.
     - **In-Lesson `d3-geo` Map Placement:** Do not dump maps exclusively into the Top-Bar Interactive Atlas. Embed zoomed Natural Earth `d3-geo` SVG maps directly inside Layer 2 narrative blocks at first-learning moments **and** mirror them in `eraAtlases` (`src/data/unit_resources_catalog.js`).
     - **Mandatory Wave-2 Open-Drawer Browser Verification Gate:** Before starting Wave 3 (paid Studio TTS / print compiles), open 3–4 sample lessons on the local dev server and **click open** `Answers`, `Hints`, `View Source` + `Reveal Answer`, `Sentence Starters & Word Bank`, in-lesson maps, and the Top-Bar Atlas — inspecting screenshots via `read_file`.
   - For a **brand-new unit blueprint** or full-unit paid Studio TTS (`> 15` new clips), get 1 upfront user sign-off on the lesson plan & prose before paying for Studio TTS; once approved (or for `<= 15`-clip delta fixes), execute Waves 3–5 end-to-end automatically without mid-wave pauses (`AGENTS.md` §2.1).
3. **Wave 3 — Studio Audio, Canonical Print Suite & Cloudflare R2 Sync:**
   - `node scripts/sync_unit_studio_media.mjs <unit_id>` (Gemini Studio Voices; `edge-tts` fallback only if credits run out, logged in `.agents/tts_backlog.md`).
   - Compile canonical Textbook, Pupil Workbook + Mark Scheme + 1-lesson slices, Retrieval Companion + Answer Key, and (KS2/KS3) Literary Companion + reading audio.
   - Run `node scripts/check_overflows.cjs <unit_id> --strict` (plus `audit_ks3_workbook_pedagogy.cjs <unit_id>` & `audit_ks3_scaffolding.cjs` on Core KS3 v2), visually inspect rendered PNGs (`p.1`, `p.N`, Verso, bespoke Rectos) via `read_file`.
   - Sync media & PDFs: `npm run sync:audio:r2` and `npm run sync:pdfs:r2`.
4. **Wave 4 — Registry Wiring, Completeness Gate & Batched Release:**
   - Wire all 12 registries in Section 3B, update `/schools/` counts (unit #76+), and run `node scripts/build_database.cjs`.
   - **GCSE 1-Min Revision Trio (`rapid-revision-trio-engine/SKILL.md`):** Run `node scripts/audit_rapid_recap_quality.mjs --unit=<unit_id> --require-backs` + `audit_gcse_spec_word_lock.cjs <unit_id> --strict --include-recaps` before TTS; lock **100% of audio re-renders & end-to-end listens strictly BEFORE `npm run build`**; complete all 7 wiring files, R2 sync (`--prefix=rapid_recap/<unit_id>` + `sync:pdfs:r2`), and browser QA.
   - Run final gates:
     - `node scripts/audit_new_unit_completeness.cjs <unit_id> --diff-against=<same_stage_sibling>` *(must report `0` Tier 1, `0` Tier 2, `DW: X/X✅`, `0` unexpected sibling registry gaps, and explicit Flagship Media scorecard)*
     - `node scripts/verify_unit_freshness.cjs <unit_id>`
     - `npm run audit:security` & `node scripts/verify_sanitization.cjs`
     - `npm run build`
   - Spot-check desktop + `390px` mobile + 1 neighbour surface in Chromium.
   - Commit locally at each clean milestone during build; run **1 automatic batched `git push origin main`** once the completed unit/wave passes `audit:pre-push` (unless user says `"hold push"`).
5. **Wave 5 — Flagship Multimedia Pillars & Completion Scorecard (Never Skip Silently):**
   - Before declaring any KS2, KS3, GCSE, IGCSE, or A-Level unit "completely finished", verify all **3 flagship multimedia pillars** surfaced in the `FM:` scorecard of `audit_new_unit_completeness.cjs <unit_id>` (either build them or log an explicit user decision to skip):
     1. **Guided Source Tours & Unit Trailer** (`guided-source-tour-engine/SKILL.md` → `public/data/source_tours/<unit_id>.json` **with** `unitCoverTour` powering the Hero *"Unit Trailer · The Big Story"* button).
     2. **Cinema Quick Stories** (`cinema-quick-story-engine/SKILL.md` → `public/data/quick_story_cinema/<unit_id>.json`, powers `2-Min Stories` & links straight from the 1-Min Recap player).
     3. **Unexpected Museum Objects** (`src/data/museum_v2/units/<unit_id>.js` + `src/data/unit_relics.js`, `npm run audit:museum-hypotheses`).

> **Permanent Build-Order & Hygiene Guardrails:**
> - **Canonical Slugs Only:** Read QR & YouTube funnel slugs verbatim from `src/data/seo_routes.js` — never guess short slugs.
> - **Audio Barrier Before Build:** Never run `npm run build` in parallel with delta TTS re-renders; confirm all MP3 listens first so `dist/` bundles final word timings.
> - **Diacritics & TTS Splits:** `audit_gcse_spec_word_lock.cjs` uses NFD diacritic folding (`Cortés` ↔ `Cortes`). Never use 2-letter hyphenated vowel splits (`-ih-`, `-ee-`, `Ee-`, `Ca-`) in `applyTtsPronunciations()`.
> - **Back-Cover Legibility:** Always inspect `node scripts/check_overflows.cjs <unit_id> --strict` — catch any `< 7.5pt` textbook or Retrieval Companion back-cover text before marking print complete.
