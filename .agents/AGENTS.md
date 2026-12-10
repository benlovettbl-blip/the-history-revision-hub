# The History Revision Hub — Master Workspace Rules (`AGENTS.md`)

> **Architecture Note:** Keep `< 20 KB` so 100% of rules load untruncated every turn; detailed runbooks live in `.agents/skills/*/SKILL.md` and load on demand.

---

## 1. Strict School Anonymity & Commercial Neutrality Policy
STRICT RULE: NEVER use the user's school name ("Meoncross", "Meoncross School") in ANY user-facing text, titles, headers, footers, meta tags, booklets, worksheets, PDFs, slides, mark schemes, teacher notes, audio scripts, or code.
1. **Commercial Independence:** All software and publications are independent commercial products for multi-school adoption.
2. **Approved Branding:** Use **"The History Revision Hub"** (`historyrevisionhub.co.uk`) or generic labels (`"The History Department"`, `"The History Portal"`, `"Fieldwork Primary Record"`, `"Fieldwork Archive"`).
3. **Zero School Identifiers:** Never include `@meoncross.co.uk`, school phone numbers, seals, teacher surname nameplates (use `<span class="line"></span>`), family links, or the retired legacy Netlify domain.
4. **White-Label Cover & Grading Customizer:** Wrap `<span class="school-brand-target">The History Department</span>` inside `data-department-name="The History Department"` (`?school=` / `SCHOOL_NAME`) and tag KS3 back-cover band columns with `data-ks3-scale` (`?grading=5-band|9-1|mastery|blank`).
5. **Sanitization & Staff Security Gate:** Run `npm run audit:security` and `node scripts/verify_sanitization.cjs` before finishing/committing. Never gate destructive controls (Rankings/Chess reset, delete, PIN unlock, config) on `staff-mode-active` or accept client `digest:` headers—require `hasVerifiedStaffSession()` (`sessionStorage`) + server-hashed passkey.
6. **Production Hosting (Cloudflare Only):** Hosted on **Cloudflare** (Pages/Workers), NOT Netlify—never propose Netlify Functions or Netlify deploys.
7. **Proactive UK GDPR, PECR & Commercial-Launch Watchdog:** Run `npm run audit:privacy` (wired into pre-commit + `audit:security`) on every push. Before adding ANY user input, server storage, third-party script/embed/API, or re-enabling `/schools/` pricing or public Rankings, proactively pause and warn the user of UK GDPR/PECR/Children's Code impacts and walk through the 4-item Commercial Launch Checklist in `.agents/skills/production-release-gate/SKILL.md`. Never claim "Zero GDPR" if any server-side student/callsign data exists.

---

## 2. Autonomous Execution, Containment & High-Signal Communication
1. **Zero Memory Burden & Pre-Planning Consumer-Graph Audit:** Never expect the user to remember CLI syntax, sync steps, or paths. Before planning any curriculum/spec change, **Step 0 MUST scan ALL digital and print consumers** (`narrative_blocks`, `visual_story_sheet` + audio, `workbook_stages`, `exam_practice`/WAGOLLs/mock banks, next-lesson `do_now`, `vocab`/`flashcards`/`vocab_cloze_text`, `sources`, `quiz`, `Arcade`/RPGs, `Plenary Arena`, `Blurt`, `Living Timelines`, `spec_trees`, `mindmaps`, `Textbooks`, `Workbooks/Markschemes`, `Retrieval Companions`, `Teacher Guides`) for inward coverage AND outward period-boundary fouls.
2. **Zero-Prompt Tablet Handoff & Pre-Teach Check:** On `"hi"`, `"hey"`, `"where are we?"`, or `"continue"`, read `.agents/task.md` + latest git commit and reply with a 3-bullet briefing: (a) Exact status, (b) Last completed work, (c) Single next step. On `"I'm about to teach [unit]"`, `"check [unit] before I print"`, or `"can you check [unit]"`, run `audit_all_workbook_app_questions.cjs <unit>` (+ unit parity script if present), `audit_exam_strip_hygiene.cjs`, and `verify_images.cjs --unit=<unit>`, then give a plain-English 3-bullet Ready/Fix summary (applying `pupil-workbook-engine`'s *"Touch-It, Wire-It"* rule before editing any legacy workbook script).
3. **High-Signal Output & Bold AI Model Guidance:**
   - End turns with a concise summary, clickable `file://` links, and **at most ONE clear next step** (1–2 sentences). Never dump multi-option essays or rollout compasses unless asked; track rollout in `WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md` and `.agents/task.md`.
   - **Mandatory Bold AI Model Guidance:** Always recommend the next model **in BOLD**: `**Recommended AI Model: Gemini 4 Neon (Medium)**` (quick chats, single-file tweaks, typos); `**Recommended AI Model: Orchestrator (Gemini 4 Neon High)**` (multi-file builds, workbook redesigns, curriculum sweeps, compile-fix loops); `**Recommended AI Model: Orchestrator (Gemini 4 Carbon Medium)**` (genuinely stuck print-geometry/architecture bugs or `/swarm` sweeps).
4. **Unit Containment, Explicit Sign-Off & Auto-Syncs:**
   - **Always Ask Before Editing Units:** Never rewrite, TTS-synthesize, or recompile curriculum units unprompted—confirm target unit(s) first. Touch only the requested unit (`unitId` guards); back up to `temp_backups/` before destructive ops; validate JS/JSON before `node scripts/sync_unit.cjs <unit_id>` (never global `npm run sync`).
   - **SOW, Glossary & Desk-Copy Freeze:** Sync `src/scheme_of_work_data.js`, `data/teacher_guidance/<unit_id>.json`, and `data/glossary/<unit_id>.json` with every unit; freeze prose/PDFs during active desk-copy windows (`schedule` cron + `.agents/task.md`).
   - **Auto Cloudflare R2 Audio & PDF Sync:** Whenever ANY `public/audio/` file (`.mp3`, `.ogg`, `timings.json`) or `public/pdfs/` file (`.pdf`) is generated or modified, automatically run `npm run sync:audio:r2` and/or `npm run sync:pdfs:r2` (delta-uploads via gitignored `.env.r2` to `media.historyrevisionhub.co.uk`).
   - **Auto Google Drive Deep Research Mirror:** Whenever ANY Deep Research report (`.agents/deep_research_*.md` or `audits/deep_research/*.md`) is created or updated, copy it to `G:\My Drive\Antigravity Projects\Deep Research\` (bulk sweeps in subfolders like `GCSE_Unit_Audits\`).

---

## 3. Specialized Skill Routing (Progressive Disclosure)
Read the matching `SKILL.md` in `.agents/skills/` before running specialized workflows:
- **KS2 Textbooks & Digital UI (`8p/16p` + Safeguarding):** `.agents/skills/ks2-classroom-textbook-engine/SKILL.md`
- **KS3 Textbooks (`8p/12p`) & Unit Orchestration:** `.agents/skills/ks3-classroom-textbook-engine/SKILL.md` & `.agents/skills/ks3-publishing-engine/SKILL.md`
- **GCSE 28-Page Master Textbooks (Zero Maps on p.3):** `.agents/skills/gcse-classroom-textbook-engine/SKILL.md`
- **Exam Spec Word-Lock (`Edexcel/AQA/OCR/iGCSE/A-Level`):** `.agents/skills/exam-specification-word-lock-engine/SKILL.md`
- **Workbooks, Retrieval & Literary Companions:** `.agents/skills/pupil-workbook-engine/SKILL.md`, `.agents/skills/retrieval-companion-engine/SKILL.md`, `.agents/skills/literary-companion-engine/SKILL.md`
- **Guided Source Tours & 10-Beat Cinema Stories:** `.agents/skills/guided-source-tour-engine/SKILL.md` & `.agents/skills/cinema-quick-story-engine/SKILL.md`
- **Quiz/Vocab & Pre-Production Release Gate:** `.agents/skills/auto-quiz-generator/SKILL.md`, `.agents/skills/auto-vocab-generator/SKILL.md`, `.agents/skills/production-release-gate/SKILL.md`

---

## 4. Curricular Pillar Taxonomy & Universal Prose Standards
1. **Official 4-Tier Publication Taxonomy:**
   - **Master Textbook:** Pure narrative classroom anthologies (zero source boxes, vocab ribbons, exam rubrics, or `[1.3]` pills).
   - **Pupil Workbook:** Consumable double-page companions (Verso 5-Stage Chronological Spine + Recto writing tasks, `#000000` monochrome interior, zero Do Nows/standalone vocab drills/stem giveaways). Never use deprecated `generate_pupil_workbooks.cjs` or `generate_textbooks.cjs`.
   - **Mock Exam Papers & Mark Schemes:** Summative timed mocks, loose Source Booklets, separate Mark Schemes, and Grade 8/9 WAGOLLs (UI label `"Mock Papers & Mark Schemes"`).
   - **Master Knowledge Retrieval Companion ("Quiz Pack"):** Slim spaced retrieval booklets from one Gen-2 engine (`generate_retrieval_companion.cjs`): KS2 `4–8p`, KS3 `8–12p`, GCSE `8–24p`, `pdf-parse`-gated, `▸`/`▸▸`/`▸▸▸` pips, per-lesson QR codes to `#lesson-N` on the BDA-friendly Interactive Web Answer Key (`retrieval_answers.html`), plus separate printable Answer Key PDF (`*_retrieval_answer_key.pdf`, `>= 8pt`).
2. **1-to-1 Narrative Block to Workbook Stage & Answerable Question Invariant:**
   - `narrative_blocks`, `workbook_stages`, and `causal_domino_spine.stages` MUST align 1-to-1 (`Block 1–5 <-> Stage 1–5`, zero orphan intros) with noun-phrase `title`s and identical `question`/`questionHeading` across App & Workbook (`<= 82 chars`). `narrative_blocks[i]` must explicitly contain every entity, date, and causal answer required by its Stage Question (zero stem giveaways).
   - **Co-Adaptation Rule:** Editing `narrative_blocks[i].text` or `workbook_stages[i].question` requires updating Stage Question, Chronology Spine, `concept_widget` (`prose_hash`), Visual Story Sheet (`sync_visual_story_sheets.cjs`) & Spotlight (`public/data/stage_answers/<unit>.json`, zero `()`) in the same turn + running `sync_unit.cjs <unit>` (no `--audio`), `audit_narrative_question_answerability.cjs <unit> --strict`, `npm run audit:stages`, and `npm run audit:freshness`.
3. **Age-Calibrated Word Budgets, Reading-Age Ceilings & Student-Writable Plain-English Law (`audit_readability.cjs <unit_id> --strict --language-strict`):**
   - **KS2 (7–11):** `50–75w`/block (cap `85w`); avg `10–13` w/s (cap `<= 22w`); **FK Reading Age `<= 12.0` (Prose FK `<= 11.5`, 3+syl `<= 10.5%`)**.
   - **KS3 (11–14):** `65–90w`/block (cap `105w`), 2 `<p>`/block; avg `12–15` w/s (cap `<= 25w`); **FK Reading Age `<= 14.0` (Prose FK `<= 13.5`, 3+syl `<= 13.0%`)**; accessible framing (*"The Traditional View"* vs *"The Modern View"*).
   - **GCSE (14–16, All Boards):** `75–100w`/block (cap `115w`, **zero padding floor**), 2 `<p>`/block; avg `14–17` w/s (cap `<= 28w`; zero semicolon/em-dash marathons); **FK Reading Age `<= 15.5` (Prose FK `<= 15.0`, 3+syl `<= 15.0%`)** calibrated to Pearson/Hodder textbooks (`FK 13.1–14.9`).
   - **Student-Writable Law, First-Mention & Jargon Ban:** Never include off-spec scientific/Latin binomials (*Clostridium perfringens/tetani/welchii*, *Bartonella quintana*) or clinical/university jargon (*hypovolaemic shock*, *femoral/brachial arteries*, *Pyrexia of Unknown Origin*, *manganese steel*, *steam autoclaves*) that pupils will never write in an exam. Introduce new people, places, titles & time-jumps on first mention. Teach spec Tier-3 terms in context; ban decorative Tier-2 bloat (*syndicate, bullion, enclaves, bastions, pamphleteers, clamour, outsourcing, fiscal, austerity, titulary, supine, corvée, grandees, remission*) & US `-ize`.
   - **Oral Read-Aloud Rhythm:** Never splice mid-sentence `—dictionary gloss—` speed bumps (`—poor beggars—`, `, or whip,`); keep authentic period nouns/verbs (*psalm, consecrated, ignited*), smooth cold sentence openers, and let `disciplinary_glossary.js` carry definitions.
   - **Key-Term Bolding Cap:** `1–3` bold spans/paragraph (hard cap `<= 4`; `<= 5w`/span unless a proper-noun title/act; never bold prose clauses).
4. **Christine Counsell Storytelling & Zero AI/Edutainment Jargon:**
   - Ban corporate AI phrases (*"Specification Mastery & Synthesis"*, *"Holistic Framework"*) and never display **"Hinge"** in visible UI/print labels (use **`"Class Discussion"`** or **`"Quick Check"`**).
   - **Narrative Craft, Forward Chronology & Block-5 Landings:** Never open paragraphs with mark-scheme signposting (*"X illuminates..."*). Open inside the scene with concrete particulars, dilemmas, quotes, and causal contrasts in natural past tense (zero present-tense shifts, zero `&`, solemn dignity on atrocities). Story enquiries MUST advance forward Block 1→5 (zero flashbacks, out-of-period objects, or pre-chewed *"Historians argue..."* Block 5s; use thematic badges on thematic lessons). Close Block 5 with a **1-sentence natural landing** (*full-circle echo*, *quiet human aftermath*, *forward hinge*, or *unresolved tension*—no repetitive formula).
5. **Spec Word-Lock, Day-1 Model Calibration & Proactive Prompts:**
   - Register exam units in `public/data/specifications/` + `data/specifications/spec_unit_registry.json` at Step 0; match spec wording verbatim across `narrative_blocks`, `spec_trees`, and `mindmaps`, passing `audit_gcse_spec_word_lock.cjs <unit_id> --strict` before `sync_unit_studio_media.mjs`.
   - Author all GCSE & KS3 models on Day 1 from `data/calibration/examiner_memory_bank.json` (tier keys, timed word budgets, SPaG, zero untaught external facts), enforced by `sync_unit.cjs` (`audit_model_calibration.cjs <unit_id> --strict`); treat `data/<unit>.json` as single source of truth after bootstrap.
   - **Proactive User Reminder:** Never expect the user to remember calibration or spec steps—if a new board/spec (Eduqas, OCR B, iGCSE, A-Level) lacks Deep Research, mark schemes, or memory-bank rules, proactively ask/remind the user upfront.

---

## 5. Pedagogical Lesson Architecture, Sources & Fact Grounding
1. **Do Now Spaced-Retrieval Law:** Never test current-lesson content; retrieve strictly from (a) Immediate Previous Lesson, (b) Earlier in Current Unit, and (c) Synoptic Prior Topics.
2. **3-Layer Digital Lesson Architecture:**
   - **Layer 1:** 5 narrative blocks with paragraph indexing (`[Act.Para]`—paragraphs only, never sentences) + audio read-aloud.
   - **Layer 2 (Dual-Coding & 7-Organiser Drawers):** Stages with plates/maps/`slide_compare` keep one calm side visual (alternating left/right, zero `image_context`). Conceptual `concept_widget`s (`visual_organiser_engine.js`) render as **full-width collapsed drawers** (badge, title & 1-line preview; `Show All`, `Step-by-Step`, `Test Me`, `Enlarge`, `Class Discussion`) across **7 layouts** (`clash, domino, matrix, pyramid, continuity, ripple, scale`), `12–18w`/node with `post_stage_5` placement for whole-lesson syntheses.
   - **Layer 3:** 5 rotated primary sources (`Source A`–`E`, single letters, zero `A1`/`A2`; maps labeled `Reference Map:`) in collapsible drawers across varied media, rotating disciplinary badges, natural 1–2 sentence model answers, and **Class Discussion** prompts (zero `"Hinge"` labels; zero 3-part provenance boxes except Medicine Paper 1 `"How useful"` `provenance_clue`).
   - **Multi-Perspective Voices, Dual-Naming & Imperial Gaze:** On empire, slavery, conflict, migration & social-hierarchy units, `>= 2/5` Layer 3 sources and `>= 50%` of Key Individual dossiers (full parity; `.kf-monogram` seals if no portrait) MUST foreground colonised, enslaved, Indigenous, female, or working-class voices—treating verbatim written/oral testimonies & petitions as equal to European oil portraits, pairing contested toponyms respectfully (*Indigenous/local + exam-spec*, e.g. *Pahá Sápa / Black Hills*) across prose & `d3-geo` Era Atlases, and interrogating colonial framing (plain-English **Edward Said’s *Orientalism*** on East–West empire units). Balance actors naturally on science/constitutional/set-text units without artificial quotas.
   - **Layer 4 (Zero Intra-Lesson Duplication):** Never reuse a Layer 2 image inside Layer 3 within the same lesson.
3. **Teacher Notes, 2-Lesson Delivery Plan & Pedagogy Bank:**
   - Every lesson in `data.js` MUST include root `teacher_notes`: `{ primer, objectives: [{ objective, primer, question }], delivery_plan }` (`"2-Lesson Sequence (50 mins each)"` 5-phase choreography), with every `source_context` ending in a **Class Discussion** prompt.
   - Synthesize new pedagogical/SEND/cognitive strategies into `src/pedagogy_data.js` (`PEDAGOGY_RESEARCH_BANK`) with citations/URLs and keep `Guide_04_Disciplinary_Pedagogy_and_Research_Evidence.pdf` (`generate_guidance_manuals.cjs`) in sync.
4. **Anti-Hallucination ("Cite-or-Silence") & Reference Shelf:**
   - Never invent biographical details, service numbers, medal classes, or combat embellishments; ground in primary records or `data/curriculum_facts_manifest.json` (`verify_curriculum_facts.cjs <unit_id>`).
   - Extract facts ONLY from `G:\My Drive\TEXTBOOKS`—never adopt non-Edexcel or legacy exam formats/tariffs.

---

## 6. Visual Provenance, Archival Styling & Reprographic Quality Gates
1. **Eyes-First Visual Pre-Flight & Master Rights Register:**
   - Always run `read_file` on EVERY visual asset before captioning or writing questions to verify literal depicted figures, mastheads/dates, and medium.
   - **Zero AI Images & 100% Commercial Clearance:** Never generate AI historical imagery. Every Layer 2 plate, `slide_compare`, cover, and portrait MUST be commercial-cleared (`commercial_use_permitted: true`: PD, Crown Copyright pre-1976, CC0, CC BY 4.0, CC BY-SA 3.0/4.0, OGL v3.0—zero CDPA s.32; `concept_widget` SVGs are Hub IP; short critiqued Layer 3 quotes use `CDPA s.30(1ZA)` with full attribution). Save Wikimedia files to `public/images/`, verify via `verify_images.cjs` + `npm run audit:provenance`, and sync `scripts/master_rights_database.json` + `generate_rights_register_pdf.cjs`.
2. **Museum-Grade Archival Presentation:**
   - FontAwesome icons only in high-level UI controls—never inside source excerpts. Zero mock shelfmarks in student source boxes.
   - Enforce `object-fit: contain;` on `.archival-image`. Family archive hero banners (`16:4`/`4:1`) use horizontal artifacts (medals, maps, letters), keeping portraits inside `.kf-portrait` (or `.kf-monogram` seal).
   - Print SVGs must include `svg g { opacity: 1 !important; }` so headless Chromium never renders blank frames.
3. **Automated Layout, Visual Screenshot Gate & Workbook Sync:**
   - Run `scripts/auto_calibrate_engine.cjs` in Puppeteer before `audit_page_budget.cjs` / `check_overflows.cjs` (`0px` overflow, `>= 95%` utilization).
   - **Post-Render Visual Inspection:** Before finishing any new/redesigned workbook, render PNGs of **Front Cover (`p.1`), Back Cover (`p.N`), Verso, and bespoke Rectos** and inspect via `read_file`: zero SVG label collisions, `d3-geo` Natural Earth coastlines, **Cover Legibility Gate** (`Lora` blurb `>= 9.0pt`, untruncated spec `>= 8.8pt`/`>= 7.8pt` dense, cover/back-cover copy `>= 7.5pt`, enforced by `check_overflows.cjs --strict`), multi-perspective cover balance, Stage 1 worked Cornell shorthand on Enquiry 1 Page 2 only, neutral print connectives, **single-layer mirrored narrow margins (`@page { margin: 0 }`, `6mm` outer / `9mm` spine / `7mm` top-bottom), borderless open ruled lines**, and uniform `8.5mm` pitch. Pair geopolitical units with a top-pill `d3-geo` Era Atlas; lock primary-database stages onto their archive while keeping core facts in prose.
   - **Topic-Led Recto + Selective Thinking Lab:** Fix the print shell (header, Cornell bridge, neutral connectives, `8.5mm` pitch) and pick the top graphic from the lesson's concept. Keep `live_thinking_lab.js` to ~6 reusable engines on 2–3 peak debate lessons/unit (`0` on `the_shoah`), separate from `live_war_room.js`.
   - **Before/After Preview, App Sync & Job Tracker:** Before creating/upgrading ANY pupil workbook, ALWAYS (1) show screenshots/summary of the **OLD workbook**, (2) pitch the **Right-Page Deep Thinking Task & visual graphic** lesson-by-lesson and wait for sign-off, (3) update `data/<unit_id>.json` (`lesson.tasks`/`exam_practice`) FIRST and sync the web app (`sync_unit.cjs <unit_id>`) 1-to-1 with the workbook, and (4) update `C:\Users\fives\Desktop\WORKBOOK_UPGRADE_JOBS.md` (`⬜ PENDING` → `✅ DONE`) + `WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md`.
4. **Screen Ergonomics, Mobile Measure & `/swarm` Hygiene:**
   - **Above-the-Fold:** No duplicate back buttons or multi-card *"How This Works"* intros; use 1-line `<details>` and `position: sticky` toolbars/audio.
   - **Mobile (`390px`) & Cold-Stranger Filter (`CLS = 0`):** Flatten nested card padding on `<= 768px` (`7–10` w/line, `hyphens: none`), clear bottom nav (`padding-bottom >= 96px`), FA6 Free icons only, zero raw `*...*` markdown. On `< 933px` (`body.hh-mobile-pupil-mode:not(.staff-mode-active)`), hide staff/club panels (`#enrichment-section`), PDFs, teacher sales footers, and SEN/projector buttons; use pupil-friendly labels (`Gap Fill`, `Quick Recall`, `Story Cards`, `Review Mistakes`); `font-size >= 16px` on inputs/selects; lock card heights + pin bottom actions (`margin-top: auto`).
   - **Parallel `/swarm` Safety:** Isolate multi-unit work in `data/<feature>/<unit_id>.json` sidecars synced via wrapper-preserving scripts (`window.UNIT_DATA` vs `export default`) and refresh `audio_hashes.json` on HTML-tag normalizations for `$0.00` TTS parity.
5. **Video Curation & BBFC Safeguarding:**
   - **Zero Hollywood/Feature-Film Trailers:** Curated educational sources only (BBC Teach/Bitesize, British Pathé, IWM, USHMM, Yad Vashem, ERA, museums, teacher-vetted explainers).
   - **BBFC Gate:** KS2 (`U`/educational only); KS3 (`U`/`PG`/`12A` max); GCSE (zero `18`). Never invent `start_sec`/`end_sec` timestamps without a verified transcript or user input.
6. **KS2 Primary Safeguarding & Child-Friendly Digital UI (`ks2_*`, Ages 7–11):**
   - **Safeguarding Fence:** In any `ks2_*` unit, `?portal=ks2`, or KS2-only view (Staff Mode OFF), Global Search (`Ctrl+K`), Arcade switchers, and Mobile chips MUST exclude all KS3/GCSE atrocity/exam content (*The Shoah*, *Weimar*, *CME*, GCSE `Exam` tab/`1 Exam Q`).
   - **Trading Cards (`<= 35w`):** Render compact **"Who Was This?" Trading Cards** (`[🔊 Say Name]`, *Who They Were*, *Famous For*, *Cool Clue*, `[🔊 Read Card Aloud]`) under `"People Who Shaped the Story"`—never GCSE dossiers.
   - **Click-Only Popups & Calm Read:** Disable hover popovers in KS2 (click/tap only), cap inline dotted vocab links to `<= 2`/block, and offer 1-tap **`Calm Read`** (`body.hh-calm-reading-mode`).
   - **Child-Friendly Copy & Arcade:** Use **`Easy Read`** & **`Page Tint`** (never `SEN`/`Overlay`); upright 2-sentence **"What We Will Discover"** hooks + `[🔊 Listen]`; Detective English source badges (*Can We Trust This Clue?*, *What Can We Work Out?*, collapsed `🏛️ Museum credit`); amber **`Practice Boost / Tricky Questions`** (`KS2 Check My Answers`); KS2 Arcade (*Secret Word Detective* with vowels & 9 tries, *90s Clock Challenge* with zero freeze, *True or Trick?*); unified **`Story Timeline`**; default **3-Ring Simple View** Mind Maps (`🔍 Extra Clues` toggle).
