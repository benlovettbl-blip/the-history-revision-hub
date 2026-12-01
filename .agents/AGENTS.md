# The History Revision Hub — Master Workspace Rules (`AGENTS.md`)

> **Architecture Note:** Keep `< 20 KB` so 100% of rules load untruncated every turn; detailed runbooks live in `.agents/skills/*/SKILL.md` and load on demand.

---

## 1. Strict School Anonymity & Commercial Neutrality Policy
STRICT RULE: NEVER use the user's school name ("Meoncross", "Meoncross School") in ANY user-facing text, titles, headers, footers, meta tags, booklets, worksheets, PDFs, slides, mark schemes, teacher notes, audio scripts, or code.
1. **Commercial Independence:** All software and publications are independent commercial products for multi-school adoption.
2. **Approved Branding:** Use **"The History Revision Hub"** (`historyrevisionhub.co.uk`) or generic labels (`"The History Department"`, `"The History Portal"`, `"Fieldwork Primary Record"`, `"Fieldwork Archive"`).
3. **Zero School Identifiers:** Never include `@meoncross.co.uk`, school phone numbers, seals, teacher surname nameplates (use `<span class="line"></span>`), family links, or the retired legacy Netlify domain.
4. **Cover Customizer:** Wrap `<span class="school-brand-target">The History Department</span>` inside `data-department-name="The History Department"` (`?school=School+Name` / `SCHOOL_NAME`).
5. **Sanitization Gate:** Run `node scripts/verify_sanitization.cjs` before finishing or committing.
6. **Production Hosting (Cloudflare Only):** The History Revision Hub runs on **Cloudflare** (Pages/Workers), NOT Netlify—never propose Netlify Functions or Netlify deployments.

---

## 2. Autonomous Execution, Containment & High-Signal Communication
1. **Zero Memory Burden & Pre-Planning Consumer-Graph Audit:** Never expect the user to remember CLI syntax, sync steps, or paths. Before planning any curriculum/spec change, **Step 0 MUST scan ALL digital and print consumers** (`narrative_blocks`, `visual_story_sheet` + card audio, `workbook_stages`, `exam_practice`/WAGOLLs/mock banks, next-lesson `do_now`, `vocab`/`flashcards`/`vocab_cloze_text`, `sources`, `quiz`, `Arcade`/RPGs, `Plenary Arena`, `Blurt`, `Living Timelines`, `spec_trees`, `mindmaps`, `Textbooks`, `Workbooks/Markschemes`, `Retrieval Companions`, `Teacher Guides`) for inward coverage AND outward period-boundary fouls.
2. **Zero-Prompt Tablet Handoff:** When the user opens with `"hi"`, `"hey"`, `"where are we?"`, or `"continue"`, read `.agents/task.md` + latest git commit and reply with a 3-bullet briefing: (a) Exact status, (b) Last completed work, (c) Single next step.
3. **High-Signal Output & Bold AI Model Guidance (Zero Clutter):**
   - Finish turns with a concise summary, clickable `file://` links, and **at most ONE single, clear next step** (1–2 sentences). Never paste "Workbook Rollout Compass" or multi-option essay dumps unless asked; track rollout in `WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md` and `.agents/task.md`.
   - **Mandatory Bold AI Model Guidance:** Always guide the user **in BOLD** on which model to pick next (`**Recommended AI Model: Gemini 4 Neon (Medium)**` for quick chats, single-file tweaks, or typo fixes; `**Recommended AI Model: Orchestrator (Gemini 4 Neon High)**` for big/multi-file builds, workbook redesigns, curriculum sweeps, or compile-fix loops; `**Recommended AI Model: Orchestrator (Gemini 4 Carbon Medium)**` only for genuinely stuck print-geometry/architecture bugs or `/swarm` sweeps).
4. **Strict Unit Containment, Explicit Sign-Off & Data Loss Prevention:**
   - **Always Ask Before Editing Units:** Never rewrite, TTS-synthesize, or recompile curriculum units unprompted—confirm target unit(s) first. Touch only the requested unit (`unitId` guards); back up to `temp_backups/` before destructive ops; validate JS/JSON syntax before `node scripts/sync_unit.cjs <unit_id>` (never global `npm run sync`).
   - **SOW, Glossary & Desk-Copy Freeze:** Sync `src/scheme_of_work_data.js`, `data/teacher_guidance/<unit_id>.json`, and `data/glossary/<unit_id>.json` with every unit; freeze prose/PDFs during active desk-copy windows (`schedule` cron + `.agents/task.md`).
   - **Automatic Cloudflare R2 Audio Sync (Zero Memory Burden):** Whenever ANY audio file under `public/audio/` (`.mp3`, `.ogg`, or `timings.json`) is generated or modified, you MUST automatically run `npm run sync:audio:r2` (delta-uploads only changed files to `media.historyrevisionhub.co.uk` using gitignored `.env.r2`) — never expect the user to remember it.

---

## 3. Specialized Skill Routing (Mandatory Progressive Disclosure)
Read the matching `SKILL.md` in `.agents/skills/` before running specialized workflows:
- **KS2 Textbooks & Digital App UI (`8p/16p` + Primary Safeguarding):** `.agents/skills/ks2-classroom-textbook-engine/SKILL.md`
- **KS3 Textbooks (`8p/12p` Anthology) & Unit Orchestration:** `.agents/skills/ks3-classroom-textbook-engine/SKILL.md` & `.agents/skills/ks3-publishing-engine/SKILL.md`
- **GCSE 28-Page Master Textbooks (Zero Maps on p.3):** `.agents/skills/gcse-classroom-textbook-engine/SKILL.md`
- **Exam Spec Word-Lock (`Edexcel/AQA/OCR/iGCSE/A-Level`):** `.agents/skills/exam-specification-word-lock-engine/SKILL.md`
- **Pupil Workbooks, Retrieval Companions & Literary Companions:** `.agents/skills/pupil-workbook-engine/SKILL.md`, `.agents/skills/retrieval-companion-engine/SKILL.md`, `.agents/skills/literary-companion-engine/SKILL.md`
- **Guided Documentary Audio Tours (Banners, Cameos & In-Lesson Sources):** `.agents/skills/guided-source-tour-engine/SKILL.md`
- **Quiz/Vocab & Pre-Production Release Gate:** `.agents/skills/auto-quiz-generator/SKILL.md`, `.agents/skills/auto-vocab-generator/SKILL.md`, `.agents/skills/production-release-gate/SKILL.md`

---

## 4. Curricular Pillar Taxonomy & Universal Prose Standards
1. **Official 4-Tier Publication Taxonomy:**
   - **Master Textbook:** Pure narrative classroom anthologies (zero source boxes, vocab ribbons, exam rubrics, or `[1.3]` pills).
   - **Pupil Workbook:** Consumable double-page companions (Verso 5-Stage Chronological Spine + Recto writing tasks, `#000000` monochrome interior, zero Do Nows/standalone vocab drills/stem giveaways). Never use deprecated `generate_pupil_workbooks.cjs` or `generate_textbooks.cjs`.
   - **Mastery Exam Pack:** Summative timed mocks, mark schemes, and Grade 8/9 WAGOLLs (UI label strictly `"Mastery Exam Pack"`).
   - **Master Knowledge Retrieval Companion ("Quiz Pack"):** Spaced retrieval booklets (KS2 `4p`, KS3 `8p`, GCSE `16–28p`) verified via `pdf-parse` (`0` Skia spillover) with 3-tier `▸`/`▸▸`/`▸▸▸` pips.
2. **Strict 1-to-1 Narrative Block to Workbook Stage & Answerable Stage Question Invariant:**
   - `lesson.narrative_blocks`, `lesson.workbook_stages`, and `lesson.causal_domino_spine.stages` MUST align 1-to-1 (`Block 1 <-> Stage 1 ... Block 5 <-> Stage 5`; zero orphan intros), with noun-phrase `title`s and identical `question`/`questionHeading` across App & Workbook (`<= 82 chars`). `narrative_blocks[i]` must explicitly contain every entity, date, and causal answer required by its Stage Question (zero stem giveaways).
   - **Mandatory Co-Adaptation Rule:** Editing `narrative_blocks[i].text` or `workbook_stages[i].question` requires updating its Stage Question, Chronology Spine, Visual Story Sheet (`sync_visual_story_sheets.cjs`), AND Spotlight (`public/data/stage_answers/<unit_id>.json`, zero `()`, varied stems) in the same turn + running `sync_unit.cjs <unit_id>` (TTS gated behind `--audio`), `audit_narrative_question_answerability.cjs <unit_id> --strict`, `npm run audit:stages`, and `npm run audit:freshness`.
3. **Age-Calibrated Word Budgets, Sentence Ceilings & Plain-English Context Law (`node scripts/audit_readability.cjs <unit_id> --strict`):**
   - **KS2 (Ages 7–11):** `50–85w`/block; avg **`11–15` w/sentence** (hard cap **`<= 22w`**); concrete everyday nouns, short sensory sentences.
   - **KS3 (Ages 11–14):** `80–110w`/block (cap `120w`), **2 `<p>` paragraphs/block**; avg **`14–18` w/sentence** (hard cap **`<= 25w`**); accessible framing (*"The Traditional View"* vs *"The Modern View"*).
   - **GCSE (Ages 14–16 — All Boards):** `110–140w`/block (cap `150w`), **2 `<p>` paragraphs/block**; avg **`16–20` w/sentence** (hard cap **`<= 30w`**; zero multi-clause semicolon/em-dash marathons).
   - **Plain-English First-Mention & Jargon Ban:** Introduce every new person, place, title, and time-jump in plain English on first mention (*who they are, where they are, why they act*—zero cold *in media res* name-drops). Stretch pupils via core Tier-3 terms explained in context; ban decorative adult Tier-2 bloat (*syndicate, bullion, enclaves, bastions, pamphleteers, clamour, outsourcing, fiscal, austerity, titulary, supine, corvée, grandees, remission*) and US `-ize` spellings.
   - **Key-Term Bolding Cap:** Aim for `1–3` bold spans/paragraph (hard cap `<= 4`/paragraph; `<= 5w`/span unless a capitalized proper-noun title/act—never bold prose clauses).
4. **Authentic Christine Counsell Storytelling & Zero AI/Edutainment Jargon:**
   - Ban corporate AI phrases (*"Specification Mastery & Synthesis"*, *"Holistic Framework"*) and never display **"Hinge"** in visible UI/print labels (use **`"Class Discussion"`** or **`"Quick Check"`**).
   - **Counsell Narrative Craft, Forward Chronology & Natural Block-5 Landings:** Never open paragraphs with mark-scheme signposting (*"X illuminates..."*, *"Once X fell..."*). Open inside the scene via concrete particulars, objects, dilemmas, short quotes, and causal contrasts in natural past tense (zero present-tense shifts, zero `&`, solemn dignity on atrocities). Story enquiries MUST advance forward from Block 1 to Block 5 (zero flashbacks, out-of-period objects, or pre-chewed *"Historical Verdict / Historians argue..."* Block 5s; use thematic badges on thematic lessons). Close Block 5 with a **1-sentence natural landing** fitting that story—*full-circle echo*, *quiet human aftermath*, *forward hinge*, or *unresolved tension* (never a repetitive callback formula).
5. **Mandatory Specification Word-Lock & Zero-Synonym Substitution Law:**
   - Register every exam unit in `public/data/specifications/` + `data/specifications/spec_unit_registry.json` at Step 0. Every substantive specification phrase (*vagabondage*, *League of German Maidens*, *Black Muslims*, *Israeli reprisals*) MUST appear verbatim inside `lesson.narrative_blocks` of **that exact Key Topic**, `spec_trees`, and `mindmaps`. Pass `node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --strict` (`0` KT gaps) BEFORE `sync_unit_studio_media.mjs`.
   - **Zero Beyond-Spec Model Answers:** Read `units/<unit_id>/data.js` + spec JSON before writing any mock model answer/WAGOLL; never pad narrow stems with untaught external treaties/events (flag thin stems instead; see `exam-specification-word-lock-engine`).

---

## 5. Pedagogical Lesson Architecture, Sources & Fact Grounding
1. **Strict Spaced-Retrieval Law for Do Now Starters:**
   - Do Nows MUST NEVER test new current-lesson content; retrieve strictly from (a) Immediate Previous Lesson, (b) Earlier in Current Unit, and (c) Synoptic Prior Topics.
2. **3-Layer Digital Lesson Architecture:**
   - **Layer 1:** 5 structured narrative blocks with paragraph indexing (`[Act.Para]`—index paragraphs only, never individual sentences) and audio read-aloud support.
   - **Layer 2 (5/5 Dual-Coding — "3 + 2" Hybrid & Single-Card Stepper):** Every block (`5/5`) needs a side visual anchor (`.narrative-visual-row`, `slide_compare`, or `concept_widget`, alternating left/right, zero `image_context` clutter)—pairing 3–4 commercial-cleared archival plates with 1–2 `concept_widget` / `slide_compare` anchors. Never render squashed multi-column mini SVG bullet boxes: conceptual `concept_widget`s MUST use a **Single-Card Tappable Stepper** (`steps: [...]`, continuous prose, zero bullets) with a **`Show All`** toggle.
   - **Layer 3:** 5 rotated primary sources (`Source A`–`Source E`, single letters, zero `A1`/`A2`; maps labeled `Reference Map:`) in collapsible drawers across varied media, rotating disciplinary badges, natural 1–2 sentence model answers, and **Class Discussion** prompts (zero `"Hinge"` UI labels; zero formulaic 3-part provenance boxes except Medicine Paper 1 `"How useful"` `provenance_clue`).
   - **Multi-Perspective Voices, Dual-Naming & Imperial Gaze (Domain-Calibrated):** On empire, slavery, conflict, migration & social-hierarchy units, `>= 2 of 5` Layer 3 sources and `>= 50%` of Key Individual dossiers (full schema parity; `.kf-monogram` seals where no portrait exists) MUST foreground colonised, enslaved, Indigenous, female, or working-class voices—treating **verbatim written/oral testimonies & petitions** as equal to European oil portraits, pairing contested toponyms respectfully (*Indigenous/local name + exam-spec name*, e.g. *Pahá Sápa / Black Hills*) across prose & `d3-geo` Era Atlases, and interrogating colonial framing (incorporating **Edward Said’s *Orientalism*** in plain English on East–West empire units). On science, constitutional, or prescribed set-text units, balance actors naturally (e.g. patients/nurses alongside doctors) without artificial quotas.
   - **Layer 4 (Zero Intra-Lesson Duplication):** Never reuse a Layer 2 image inside Layer 3 within the same lesson.
3. **Teacher Notes, 2-Lesson Delivery Plan & Pedagogy Bank:**
   - Every lesson in `data.js` MUST include root `teacher_notes`: `{ primer, objectives: [{ objective, primer, question }], delivery_plan }` following the `"2-Lesson Sequence (50 mins each)"` 5-phase choreography, with every `source_context` ending in a targeted **Class Discussion** prompt.
   - Whenever pedagogical/SEND/cognitive strategies are developed, proactively synthesize them into `src/pedagogy_data.js` (`PEDAGOGY_RESEARCH_BANK`) with academic citations/URLs and keep `Guide_04_Disciplinary_Pedagogy_and_Research_Evidence.pdf` (`scripts/generate_guidance_manuals.cjs`) synchronized.
4. **Anti-Hallucination ("Cite-or-Silence") & Reference Shelf:**
   - Never invent biographical details, service numbers, medal classes, or combat embellishments; ground in primary records or `data/curriculum_facts_manifest.json` (`verify_curriculum_facts.cjs <unit_id>`).
   - Extract historical facts ONLY from `G:\My Drive\TEXTBOOKS`—never adopt non-Edexcel or legacy exam formats/tariffs.

---

## 6. Visual Provenance, Archival Styling & Reprographic Quality Gates
1. **Eyes-First Visual Pre-Flight & Master Rights Register:**
   - Always run `read_file` on EVERY visual asset before captioning or authoring questions to verify literal depicted figures, printed mastheads/dates, and medium.
   - **Zero AI Images & 100% Commercial Clearance:** Never generate AI historical imagery. Every Layer 2 plate, `slide_compare`, cover, and portrait MUST be cleared for commercial sale (`commercial_use_permitted: true`: Public Domain, Crown Copyright pre-1976, CC0, CC BY 4.0, CC BY-SA 3.0/4.0, or OGL v3.0—zero CDPA s.32; `concept_widget` SVGs are Hub IP; short critiqued Layer 3 quotes use `CDPA s.30(1ZA)` with full attribution). Save Wikimedia files locally to `public/images/`, verify via `verify_images.cjs` + `npm run audit:provenance`, and sync `scripts/master_rights_database.json` + `generate_rights_register_pdf.cjs`.
2. **Museum-Grade Archival Presentation:**
   - Restrict FontAwesome icons to high-level UI controls—never inside historical source excerpts. Zero fake/mock accession shelfmarks in student-facing source boxes.
   - Enforce `object-fit: contain;` on `.archival-image` (zero cropping of primary evidence). Family archive hero banners (`16:4` / `4:1`) must use horizontal physical artifacts (medals, trench maps, letters), keeping portrait headshots inside profile cards (`.kf-portrait`, or `.kf-monogram` wax seal for composite archetypes).
   - Print SVGs must include static overrides (`svg g { opacity: 1 !important; }`) so headless Chromium never renders blank animated frames.
3. **Automated Layout, Mandatory Visual Screenshot Gate & Page-Budget Engine:**
   - Every PDF compiler must run `scripts/auto_calibrate_engine.cjs` in Puppeteer before `scripts/audit_page_budget.cjs` / `scripts/check_overflows.cjs` (`0px` overflow, `>= 95%` optimal space utilization) rather than manually hacking prose strings.
   - **Mandatory Post-Render Visual Inspection (Workbooks & SVGs):** Before reporting a new/redesigned workbook complete, render PNGs of Cover, Verso, and every bespoke Recto page and inspect via `read_file` to verify zero SVG label collisions, `d3-geo` Natural Earth coastlines (zero stick polygons), SEND `Inter` legibility, multi-perspective cover balance (never a lone imperial general), Stage 1 worked Cornell shorthand on Enquiry 1 Page 2 only, content-neutral print connectives, **single-layer mirrored narrow margins (`@page { margin: 0 }`, `6mm` outer / `9mm` spine gutter / `7mm` top-bottom), borderless open ruled lines (zero vertical outer side walls around writing lines)**, and uniform `8.5mm` line pitch across Verso and Recto. Pair geopolitical units with a top-pill `d3-geo` Era Atlas, and lock primary-database stages directly onto their archive while keeping core facts in prose.
   - **Topic-Led Recto + Selective Thinking Lab:** Never lock workbooks to repeating archetypes—fix the print shell (header, Cornell bridge, neutral connectives, `8.5mm` pitch) and pick the top graphic from the lesson's concept. Keep `live_thinking_lab.js` to ~6 reusable engines on 2–3 peak debate lessons/unit (`0` on `the_shoah`), and keep `live_war_room.js` separate.
4. **Digital Screen Ergonomics, Mobile Measure & Parallel `/swarm` Hygiene:**
   - **Above-the-Fold Discipline:** Never stack duplicate back buttons or multi-card *"How This Works"* intros above active learning workspaces; use 1-line `<details>` disclosures and dock interactive toolbars/audio (`position: sticky`) directly to the content they control.
   - **Mobile (`390px`) Line Measure & Safe Areas:** Flatten nested card padding on `<= 768px` so body prose maintains `7–10` words/line (`hyphens: none`), clear fixed bottom nav bars (`padding-bottom >= 96px`), use FA6 Free icons only, and never render unparsed `*...*` markdown in HTML views.
   - **15-Year-Old Cold-Stranger Mobile Filter & Zero-Jump Thumb-Zone (`CLS = 0`):** Audit all `< 933px` pupil views (`body.hh-mobile-pupil-mode:not(.staff-mode-active)`) with zero staff login: hide staff/co-curricular club panels (`#enrichment-section`), PDFs, teacher sales footers, and SEN/projector buttons; translate teacher jargon (`Gap Fill`, `Quick Recall`, `Story Cards`, `Review Mistakes`); enforce `font-size >= 16px` on inputs/selects; and lock card heights + pin bottom action buttons (`margin-top: auto`) so reveal/next thumb targets never jump vertically.
   - **Parallel `/swarm` Safety:** Isolate multi-unit content authoring in `data/<feature>/<unit_id>.json` sidecars synced via wrapper-preserving scripts (`window.UNIT_DATA` vs `export default`) and refresh `audio_hashes.json` on pure HTML-tag normalizations to preserve `$0.00` TTS parity.
5. **Video Curation & Safeguarding Standard:**
   - **Zero Hollywood / Feature-Film Trailers:** Banned across all units (never auto-fill quotas); use curated educational sources only (BBC Teach/Bitesize, British Pathé, IWM, USHMM, Yad Vashem, ERA, museum archives, and teacher-vetted explainers).
   - **Hard Key-Stage BBFC Age Gate:** KS2 (`U` / educational only; zero `12A`/`15`/`18`); KS3 (`U`/`PG`/`12A` max; strictly zero `15` or `18`); GCSE (strictly zero `18`).
   - **Zero Guessed Timestamps:** Never invent or guess `start_sec`/`end_sec` clip timings unless supplied by the user or verified from an actual timestamped transcript.
6. **KS2 Primary Safeguarding & Child-Friendly Digital UI Standard (`ks2_*` Units, Ages 7–11):**
   - **Strict KS2 Safeguarding Fence:** In any `ks2_*` unit, `?portal=ks2` session, or KS2-only pinned view (Staff Mode OFF), Global Search (`Ctrl+K`), Arcade course switchers, and Mobile quick-chips MUST strictly exclude all KS3/GCSE atrocity/exam content (*The Shoah*, *Weimar & Nazi Germany*, *CME*, GCSE `Exam` tab/`1 Exam Q`).
   - **Bite-Sized Key Individual Trading Cards (`<= 35w`):** Never show ~130w GCSE dossiers or 5-box flip backs on KS2; render compact **"Who Was This?" Trading Cards** (`[🔊 Say Name]`, 1-sentence *Who They Were*, *Famous For*, *Cool Clue*, `[🔊 Read Card Aloud]`) under `"People Who Shaped the Story"`.
   - **Click-Only Popups & Calm Read (`0` Hover Flicker):** Disable accidental mouse-hover popovers on inline vocabulary, figure chips, and hero banners in KS2 (open on deliberate click/tap only); cap inline dotted vocab links to `<= 2` per block; and provide a 1-tap **`Calm Read`** launchpad toggle (`body.hh-calm-reading-mode`).
   - **Child-Friendly Copy, Arcade & Stigma-Free Controls:** Use top-bar **`Easy Read`** & **`Page Tint`** (never `SEN`/`Overlay`); replace long italic synopses with upright 2-sentence **"What We Will Discover"** hooks + `[🔊 Listen]`; use Detective English source badges (*Can We Trust This Clue?*, *What Can We Work Out?*, collapsed `🏛️ Museum credit`); frame quizzes as warm amber **`Practice Boost / Tricky Questions`** (`KS2 Check My Answers`); adapt KS2 Arcade (*Secret Word Detective* with vowels & 9 tries, *90s Clock Challenge* with zero freeze, *True or Trick?*); unify **`Story Timeline`**; and default KS2 Mind Maps to a **3-Ring Simple View** (`🔍 Extra Clues` toggle).
