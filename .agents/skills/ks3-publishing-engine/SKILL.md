---
name: KS3 Publishing Engine
description: Comprehensive curriculum orchestration standard and automated sync pipeline for authoring, updating, and validating Key Stage 3 units across web app, pure narrative textbooks, and double-page pupil workbooks.
---

# Key Stage 3 Publishing & Unit Orchestration Engine

## Trigger
Activate this skill whenever creating, updating, refactoring, or syncing a Key Stage 3 unit or lesson (Years 7, 8, or 9: `medieval_england`, `water_and_sanitation`, `early_modern_world`, `monarchy_religion_power`, `first_british_empire`, `second_british_empire`, `industrialisation_and_empire`, `australia`, `great_war`, `great_war_part2`, `the_shoah`, `cold_war`, `post_war_britain`).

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
   - **Zero Visible `"Hinge"` Jargon:** Never display the word `"Hinge"` in visible UI/teacher/pupil headings; use `"Class Discussion"` or `"Quick Check"`.
3. **Co-Adaptation & Glossary Completeness:**
   - Whenever `narrative_blocks[i]` changes, verify its paired `workbook_stages[i].question` (`<= 82 chars`, zero answer giveaways), `causal_domino_spine`, and `public/data/stage_answers/<unit_id>.json` (`sync_stage_questions.cjs` + `sync_spotlight_stage_answers.cjs` + `audit_narrative_question_answerability.cjs <unit_id> --strict`).
   - Verify `data/glossary/<unit_id>.json` exists and is populated (20–25 terms), and check `src/scheme_of_work_data.js` + `data/teacher_guidance/<unit_id>.json` so unit titles/date ranges match `data.js`.
4. **Workbook Stage Paragraph Indexing (`paraRef`):**
   - Every stage in `workbook_stages` and the workbook renderer MUST define `para_ref` / `paraRef` (e.g. `'[1.1–1.2]'`).
5. **Automated Audit Gate:** Enforced via `npm run audit:stages` (`node scripts/detailed_stage_inspection.cjs` + `audit_narrative_question_answerability.cjs --strict` + `sync_spotlight_stage_answers.cjs --all --audit`).

---

## 2. Spiral Curriculum Strands & Second-Order Disciplinary Rotation
1. **Thematic Strands (`src/curriculum_strands.cjs`):**
   Every KS3 unit maps to the 4 spiral storylines rendered on Page 1 covers:
   - *Sovereignty, State & Power*
   - *Trade, Technology & Empire*
   - *Ideology, Faith & Causation*
   - *Resistance, Agency & Rights*
2. **Rotating Historical Skills:**
   Enquiries across each unit systematically rotate second-order concepts (*Change & Continuity*, *Source Utility*, *Causation & Consequence*, *Historical Significance*, *Historiographical Interpretations*, *Turning Point Analysis*) so pupils build balanced disciplinary fluency without repetitive task fatigue.
3. **KS3 Age-Appropriate Disciplinary Phrasing & Unified Writing Ladder (`scripts/audit_ks3_writing_engine.cjs`):**
   - Avoid intimidating post-16 academic labels like *"orthodox critique"*, *"revisionist defense"*, or *"Carthaginian Peace"* in pupil-facing prompts; use clear classroom phrasing such as *"The Traditional View"* vs *"The Modern View"*.
   - **Zero GCSE Exam Codes on KS3 Tasks:** Never include `[4 marks]`, `[8 marks]`, `[12 marks]`, or `Question 2:` / `Question 3(b):` prefixes on KS3 `lesson.tasks`.
   - **Uniform KS3 Paragraph Progression (`{ col, prompt }` objects, `1–4` short sentence starters max, zero `Introduction` boxes, `PEEL` not `PEE`):**
     - **Causal / Importance (`Explain why...` / `Explain the importance...`):** Strictly **2 PEEL Paragraphs** (`0` intro, `0` conclusion; 2-paragraph `model_answer`) — stepping up cleanly to **3 PEEL Paragraphs** at GCSE (`12m`).
     - **Judgement Essay (`"...How far do you agree?"`):** Strictly **3 Boxes** — `PEEL Paragraph 1 (Agree)` + `PEEL Paragraph 2 (Disagree)` + `Final Verdict (2–3 Sentences)` getting pupils off the 50/50 fence (`0` intro; 3-part `model_answer`).
     - **Chronological Narrative (`Write a narrative account...`):** Strictly **3 Steps** (`Beginning`, `Turning Point`, `Outcome`; 3-paragraph `model_answer`).
     - **Short 1-Paragraph (`Explain one consequence/difference/feature`):** **2 PEEL Steps** (`Point & Evidence`, `Explain & Link`; 1-paragraph `model_answer`).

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
node scripts/check_overflows.cjs --unit=<unit_id> --strict
npm run audit:stages
node scripts/verify_sanitization.cjs
node scripts/verify_images.cjs
```
> **Critical Ordering Note:** `scripts/sync_unit.cjs <unit_id>` invokes legacy monochrome `render_<unit_id>_textbook.cjs` if present. Always run `node scripts/compile_master_textbook.cjs <unit_id>` **after** `sync_unit.cjs` so `public/pdfs/<unit_id>_textbook.pdf` retains its Full-Colour Editorial Master Textbook layout (`97% ✅ OPTIMAL`, `>= 22px` lesson clearance / `>= 40px` cover clearance across `deviceScaleFactor: 1` and `2`).
