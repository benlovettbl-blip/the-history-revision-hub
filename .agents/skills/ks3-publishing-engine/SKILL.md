---
name: KS3 Publishing Engine
description: Comprehensive curriculum orchestration standard and automated sync pipeline for authoring, updating, and validating Key Stage 3 units across web app, pure narrative textbooks, and double-page pupil workbooks.
---

# Key Stage 3 Publishing & Unit Orchestration Engine

## Trigger
Activate this skill whenever creating, updating, refactoring, or syncing a Key Stage 3 unit or lesson (Years 7, 8, or 9 — all 16 existing units: `medieval_england`, `water_and_sanitation`, `medieval_world_connected`, `monarchy_religion_power`, `first_british_empire`, `age_of_revolutions`, `industrialisation_and_empire`, `second_british_empire`, `australia`, `great_war`, `great_war_part2`, `interwar_ww2`, `the_shoah`, `cold_war`, `us_civil_rights`, `post_war_britain`, plus all 7 planned new units: `ks3_migration_britain`, `stuarts_civil_war`, `ks3_local_history_detective`, `pre_1066_britain`, `medieval_lives_and_wars`, `early_modern_empires`, `russia_china_revolutions`).

> **Evergreen KS3 v3 & DfE 2026–2028 No-Regret Rule:** Bake timeless historical breadth (Pre/Post-11th C. bridges, Four-Nations British Isles union & devolution, wider worlds & indigenous societies, material/oral/landscape/media evidence, Oracy, and embedded diversity) organically into units—never hard-code unconfirmed DfE draft labels into voiced narrative audio. Keep official NC badges strictly in swappable front-matter/metadata.

## Delegation to Companion Skills
- **KS3 Companion Textbooks:** Must strictly follow `ks3-classroom-textbook-engine` (**100% pure narrative reading anthologies**—zero primary source boxes, zero vocabulary ribbons, zero exam rubrics, zero in-prose `para-ref` pills).
- **KS3 Pupil Workbooks:** Must strictly follow `pupil-workbook-engine` (**16-Page or 20-Page Core KS3 Edition v2 Facing-Spread Workbooks** via `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`): All-5-at-Top Lesson Notes Verso + 8-Family Monochrome Right-Page Task mirrored in `public/data/ks3_scaffolding/`, Contrasting Artworks Centrefold, Unexpected Museum Finale, and v3 Editorial Back Cover). Legacy 4-page-per-enquiry and boxed-spine scripts are archived for existing/frozen units only (and `the_shoah` 36p Witness Edition is a one-off solemn exception); never use them for new KS3 units or retired `generate_pupil_workbooks.cjs`.
- **KS3 Quiz Packs:** Must strictly follow `retrieval-companion-engine` (**8-Page Zero-Spillover Retrieval Companion**).

---

## 1. Mandatory Workbook-to-Narrative Stage Synchronization & Counsell Craft
To guarantee teachers and pupils can immediately match the 5 workbook enquiry stages with the reading paragraphs projected on the whiteboard:
1. **Strict 1-to-1 Alignment Invariant:** `lesson.narrative_blocks`, `lesson.workbook_stages`, and `lesson.causal_domino_spine.stages` in `units/<unit_id>/data.js` MUST all contain **exactly 5 items** in 1-to-1 correspondence (Block 1 <-> Stage 1 ... Block 5 <-> Stage 5; zero orphan intro blocks). *(Note: Legacy 3-trigger-word columns/chips are retired.)*
2. **Word Budget & Non-Mechanical Year 7–9 Narrative Craft Standard:**
   - **Rigid Outer Skeleton, Flexible Block-5 Landing:** Keep the 1-to-1 `5 blocks <-> 5 workbook stages` backbone untouched (`2` `<p>` paragraphs per block, Blocks 1–4 punchy `70–95w` [cap `105w`], **Block 5 flexes up to `120w`** with an optional standalone 2-sentence Chapter Pull-Back `<p>` within an overall `~380–450w` lesson budget; `ProseFK <= 13.5`, `3+syl <= 13.0%`; Year 7 units target warmer `ProseFK <= 12.0–12.5` and `<= 2–3` genuinely unfamiliar names/terms per block).
   - **Cold-Open Prologue (App & Printed Spreads):** Every lesson opens with a 2-sentence historical cold-open (`30–40w`) printed on both the web app and 2-page textbook verso spreads (`SETTING THE SCENE`)—strictly zero meta-commentary (*"Modern textbooks call..."*, *"Internet clickbait..."*).
   - **Five Varied Camera Shots (Non-Mechanical Block Craft):**
     - *Varied Openings:* Never start consecutive blocks with `"In [Year], ..."`. Rotate across a sensory scene, a named person in motion, a short 5–7 word punchy hook, an authentic short quote, or a sharp causal hinge.
     - *Varied Internal Job:* Never force every block into an identical `"Sensory opener -> Dilemma -> Pull-back"` template. Alternate between tight human zoom-in, rapid cause-and-effect chain, and crisp contrast.
     - *Oral Cadence & Stepping-Stones:* Mix short crisp sentences between longer flowing ones; bridge Blocks 2–4 with natural stepping-stone transitions; ban parenthetical speed bumps like `(r. c. 1310–33)` or mid-sentence gloss dashes.
     - *Varied 1–2 Sentence Chapter Pull-Back (End of Block 5, flex `<= 120w`):* Give Block 5 room to resolve the lesson event AND widen cleanly back to the Enquiry Question (using an optional short final `<p>`), rotating across four endings: full-circle echo, quiet human aftermath, forward hinge, or unresolved tension.
     - *Prose Leads, Quiz Follows & Cite-or-Silence:* Write natural English first and align quiz answers to match (never bend prose around quiz substrings). Open with concrete human particulars, period irony, or short authentic quotes—strictly zero invented fictional characters, strictly past tense, zero `&` ampersands, and solemn dignity on atrocities.
     - *Pre-Audio Narrative Craft Gate (Mandatory Before TTS — Zero Blind Auto-Trimming):* Assign each block's camera shot at Draft 0 (`1` sensory scene, `1` short `5–8w` hook, `1` named-human-first, `1` verified Layer-3 quote, `1` causal/contrastive hinge) and **never run blind automated word-chopping scripts** (`polish_*.cjs`). Run `node scripts/audit_narrative_craft.cjs <unit_id> --strict` (`>= 65w` KS3 floor, `.text === .content`, zero `"Why...?"` openers, zero present-tense/colloquial slips, zero `>= 3` consecutive `[Adj+Noun]+[PastVerb]` openers, and `>= 1` short hook + P2 twist + primary quote) BEFORE spending a penny on Studio TTS.
     - *Plain-English Synthesis & Zero Unexplained Metaphor Law:* **Do NOT loosen the `65–105w` KS3 word cap (Block 5 `<= 120w`)**—clear literal prose fits comfortably in `85–102w`. Especially in Stage 5 and synthesis blocks, state literal historical cause-and-effect rather than poetic compression, unexplained emblems (*"stone, soil, and ink"*), personified objects (*"combs carried voices"*), verbless slogans (*"Same two thousand years, opposite verdicts."*), or clipped imperatives (*"Stress Spitalfields silk… Add…"*). Heading date tags must match the actual dates inside the block—never blur centuries-apart peoples together as *"side by side"*. Perform a **cold read-aloud check on every Stage 5 block** before triggering Wave 3 Studio TTS.
   - **Zero Visible `"Hinge"` Jargon:** Never display the word `"Hinge"` in visible UI/teacher/pupil headings; use `"Class Discussion"` or `"Quick Check"`.
3. **Co-Adaptation & Glossary Completeness:**
   - Whenever `narrative_blocks[i]` changes, verify its paired `workbook_stages[i].question` (`<= 82 chars`, zero answer giveaways), `causal_domino_spine`, and `public/data/stage_answers/<unit_id>.json` (`sync_stage_questions.cjs` + `sync_spotlight_stage_answers.cjs` + `audit_narrative_question_answerability.cjs <unit_id> --strict`).
   - Verify `data/glossary/<unit_id>.json` exists and is populated (20–25 terms), and check `src/scheme_of_work_data.js` + `data/teacher_guidance/<unit_id>.json` so unit titles/date ranges match `data.js`.
4. **Workbook Stage Paragraph Indexing (`paraRef`):**
   - Every stage in `workbook_stages` and the workbook renderer MUST define `para_ref` / `paraRef` (e.g. `'[1.1–1.2]'`).
5. **Automated Audit Gate:** Enforced via `npm run audit:stages` (`node scripts/detailed_stage_inspection.cjs` + `audit_narrative_question_answerability.cjs --strict` + `sync_spotlight_stage_answers.cjs --all --audit`).

---

## 2. Spiral Curriculum Strands, Uniform Per-Unit Skill Rotation & Evergreen KS3 v3 Writing Standard
1. **Thematic Strands (`src/curriculum_strands.cjs`):**
   Every KS3 unit maps to the 4 spiral storylines rendered on Page 1 covers:
   - *Sovereignty, State & Power*
   - *Trade, Technology & Empire*
   - *Ideology, Faith & Causation*
   - *Resistance, Agency & Rights*
2. **Uniform Per-Unit Disciplinary Rotation (Zero Compensatory Skew):**
   Every `5–7` lesson KS3 unit (existing or new) organically spans **4–6 distinct second-order concepts** governed by the history itself (`1–2` Causation/Consequence, `1` Evidential Enquiry, `1` Historical Interpretations, `1` Change & Continuity *or* Similarity & Difference, `1` Historical Significance / Turning-Point judgement). Never overload new units to compensate for older ones.
3. **3-Way Lesson Alignment Lock (`audit_ks3_writing_engine.cjs --strict-v3`):**
   Inside every Core KS3 v2/v3 lesson, **Headline Enquiry Question ↔ Right-Page Thinking Lab (`public/data/ks3_scaffolding/<unit>.json`) ↔ Extended Writing Task (`lesson.tasks`)** MUST target the **same** second-order concept (zero split-brain Historian Audit → `Explain why...` mismatches).
4. **Evergreen KS3 v3 Writing Standard (Zero `PEEL`, Zero GCSE Backwash, Oracy-Ready):**
   - **Zero `PEEL` / `PEE` Acronyms:** Retire formulaic `"PEEL"` labels (Ofsted 2023; Foster & Gadd, *TH* 152). Use authentic disciplinary paragraph functions inside `{ col, prompt }` structure strips (`1–4` concise sentence starters max, zero `Introduction` boxes, zero `"In conclusion..."`).
   - **Zero GCSE Exam Codes & Zero `two_features`:** Strictly **1 focused extended writing task per lesson** (`tasks.length === 1`), zero `[4/8/12 marks]` tags, zero `Question 2:` prefixes, and zero legacy `Describe two features` tasks.
   - **Disciplinary Task Architectures (All 7 Concepts Supported):**
     - **Causation / Consequence / Significance / Comparison / Change & Continuity:** `2–3` linked analytical paragraphs (*Claim → Selected Evidence → Weighing / Analytical Link*; matching `2–3`-paragraph `model_answer`).
     - **Evaluative Judgement (`"...How far do you agree?"`):** `3` boxes — *Supporting Argument* + *Counter-Argument* + *Final Verdict* (`0` intro; 3-part `model_answer`).
     - **Explanatory Narrative:** `3` turning-point steps (*Opening Condition → Decisive Turning Point → Consequence/Shift*; 3-paragraph `model_answer`).
     - **Evidential Enquiry & Historical Interpretations:** `2–3` structured analytical steps examining provenance/context/inference or historian claims/tone/evidence selection (`2–3`-paragraph `model_answer`).
     - **Partner Talk / Oracy Rehearsal (`oracy_prompt`):** Include a concise 1-line accountable peer-talk cue (`scaffolding.oracy_prompt` or `lesson.oracy_prompt`) to rehearse the core argument orally before drafting.
   - **Clear Classroom Historiography:** Use accessible phrasing (*"The Traditional View"* vs *"The Modern View"*, or named historians in Y8–9) rather than intimidating post-16 jargon (*"orthodox critique"*, *"Carthaginian Peace"*).
   - **Uniform Metadata & Furniture:** Explicit `year_group` (`Year 7`, `Year 8`, `Year 9`, or `Modular KS3 (Years 7–9)`), `"ks3_standard": "v3"` once upgraded/built, and `100%` `concept_widget` coverage (`the_shoah` retains its Solemn Witness Edition with `0` gamified Thinking Labs while stripping legacy `PEEL`/`two_features` task labels).

---

## 3. Visual Evidence, Framing & Portrait Integrity Standards
1. **Eyes-First Visual Inspection:** Always run `read_file` on candidate images before assigning captions or questions, and synchronize every visual source in `scripts/master_rights_database.json` + `node scripts/generate_rights_register_pdf.cjs`.
2. **Universal Zero-Crop Archival Framing (`object-fit: contain`):**
   - Primary historical sources (`.archival-image`) in curriculum views and print artifacts MUST use `object-fit: contain;` on a neutral `#f8fafc` archival backing (`border: 1px solid #e2e8f0;`)—NEVER `object-fit: cover;`, which crops inscriptions or historical figures (`isCroppedSource` build failure).
   - Wide tapestries or trench maps use `.panoramic-source` (`column-span: all`).
3. **Historical Individual Portrait & Wax Seal Monogram Policy:**
   - Biographical thumbnails (`.kf-portrait`) must display authentic contemporary portraits, busts, or coin/seal profiles of that individual—never ships, castles, crowd battle scenes, or AI images.
   - For composite archetypes where no likeness exists (e.g. *"The Tudor Yeoman"*), render the typographic `.kf-monogram` wax seal badge (`RECORD` / `ARCHIVE`).
4. **Zero Intra-Lesson Image Duplication:** Layer 2 narrative support plates (2–3 alternating `.narrative-visual-row` plates) must never duplicate any image used in Layer 3 primary source drawers (`Sources A–E`).

---

## 3B. Mandatory Home Read-Aloud Literary Companion Requirement
Every new KS2 or KS3 unit MUST include a complete, creative **Home Read-Aloud Literary Companion** before the unit is considered finished or printed (so Outside Back Cover `p. N` always carries real named stories and working QR codes, never generic placeholders):
1. Author `data/literary_companions/<unit_id>.json` with 1-to-1 coverage across all lessons rotating across the **3-Voice Literary Diet** (`storied_micro_history` Robert Lacey-style true historical stories, `verbatim_literature` public-domain poetry/novels/myth, and `intimate_eyewitness` diaries/memoirs/letters) with zero invented fiction and zero dry statutes.
2. Register `<unit_id>` in `scripts/audit_literary_companions.cjs`, `scripts/sync_literary_companion.cjs`, `scripts/render_literary_companion_booklets.cjs`, `src/guided_reading.js`, `src/data/seo_routes.js`, `src/data/unit_resources_catalog.js` (`literaryAnthology`), and `src/verified_pdf_manifest.js`.
3. Synthesize `public/audio/reading/<unit_id>/r0.mp3..r{N-1}.mp3` + `timings.json` + `audio_hashes.json` (Gemini Studio TTS or British Edge Neural TTS `$0.00` fallback logged in `.agents/tts_backlog.md`) and sync to R2.
4. Run and pass `node scripts/audit_literary_companions.cjs <unit_id>`, `node scripts/sync_literary_companion.cjs <unit_id>`, and `node scripts/render_literary_companion_booklets.cjs <unit_id>` (`pdf-parse` exact 8p/12p/16p gate).

---

## 4. Safe Unit Synchronization, Studio Audio & Full-Colour Textbook Pipeline
Whenever modifying or compiling a KS3 unit, run the unit-scoped pipeline (never global `npm run sync` unless explicitly requested, and **never overwrite prose or PDFs of classroom-frozen units** where desk copies are already printed):
```bash
node scripts/sync_unit_studio_media.mjs <unit_id>   # Required whenever narrative_blocks prose changes!
node scripts/sync_unit.cjs <unit_id>
node scripts/compile_master_textbook.cjs <unit_id>  # Re-compile Full-Colour Master Textbook AFTER sync_unit.cjs!
node scripts/build_database.cjs                     # Syncs public/data/<unit_id>.json + database_index.json slugs
node scripts/audit_ks3_writing_engine.cjs <unit_id> --strict-v3
node scripts/audit_ks3_workbook_pedagogy.cjs <unit_id>
node scripts/check_overflows.cjs --unit=<unit_id> --strict
npm run audit:stages
node scripts/verify_sanitization.cjs
node scripts/verify_images.cjs
```
> **Critical Ordering Note:** `scripts/sync_unit.cjs <unit_id>` invokes legacy monochrome `render_<unit_id>_textbook.cjs` if present. Always run `node scripts/compile_master_textbook.cjs <unit_id>` **after** `sync_unit.cjs` so `public/pdfs/<unit_id>_textbook.pdf` retains its Full-Colour Editorial Master Textbook layout (`97% ✅ OPTIMAL`, `>= 22px` lesson clearance / `>= 40px` cover clearance across `deviceScaleFactor: 1` and `2`).
