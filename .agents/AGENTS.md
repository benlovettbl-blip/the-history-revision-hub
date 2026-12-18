# The History Revision Hub — Master Workspace Rules (`AGENTS.md`)

> **Architecture Note:** Keep `< 20 KB` so 100% of rules load untruncated every turn; detailed runbooks live in `.agents/skills/*/SKILL.md` and load on demand.

---

## 1. Strict School Anonymity & Commercial Neutrality Policy
STRICT RULE: NEVER use the user's school name ("Meoncross", "Meoncross School") in ANY text, title, header, footer, meta tag, booklet, worksheet, PDF, slide, mark scheme, notes, audio script, or code.
1. **Commercial Independence:** Independent commercial products for multi-school adoption.
2. **Approved Branding:** Use **"HistoryStep"** (`historystep.co.uk` / `media.historystep.co.uk` / `contact@historystep.co.uk` / `@historystep`) or generic labels (`"The History Department"`, `"History Portal"`, `"Fieldwork Primary Record"`, `"Fieldwork Archive"`). Keep `historyrevisionhub.co.uk` as legacy 301 alias only.
3. **Zero School Identifiers:** Ban `@meoncross.co.uk`, school phones, seals, teacher surname nameplates (`<span class="line"></span>`), family links, and retired Netlify domains.
4. **White-Label Customizer:** Wrap `<span class="school-brand-target">The History Department</span>` inside `data-department-name="The History Department"` (`?school=`/`SCHOOL_NAME`) and tag KS3 back-cover band columns with `data-ks3-scale` (`?grading=5-band|9-1|mastery|blank`).
5. **Sanitization & Staff Security Gate:** Run `npm run audit:security` + `node scripts/verify_sanitization.cjs` before finishing/committing. Never gate destructive controls (Rankings/Chess reset, delete, PIN unlock, config) on `staff-mode-active` or client `digest:` headers—require `hasVerifiedStaffSession()` (`sessionStorage`) + server-hashed passkey.
6. **Production Hosting (Cloudflare Only):** Hosted on **Cloudflare** (Pages/Workers), NOT Netlify—never propose Netlify Functions/deploys.
7. **Proactive UK GDPR, PECR & Commercial-Launch Watchdog:** Run `npm run audit:privacy` (wired into pre-commit + `audit:security`) on every push. Before adding user input, server storage, third-party script/embed/API, or re-enabling `/schools/` pricing or public Rankings, pause and warn of UK GDPR/PECR/Children's Code impacts + walk through the 4-item Commercial Launch Checklist in `production-release-gate/SKILL.md`. Never claim "Zero GDPR" if server-side student/callsign data exists.

---

## 2. Autonomous Execution, Containment & High-Signal Communication
1. **Zero Memory Burden & Step-0 Consumer-Graph Audit:** Never expect the user to remember CLI syntax/paths. Before planning any curriculum/spec change, **Step 0 MUST scan ALL digital/print consumers** (`narrative_blocks`, `visual_story_sheet`+audio, `workbook_stages`, `exam_practice`/WAGOLLs/mocks, next-lesson `do_now`, `vocab`/`flashcards`/`vocab_cloze_text`, `sources`, `quiz`, `Arcade`/RPGs, `Plenary Arena`, `Blurt`, `Living Timelines`, `spec_trees`, `mindmaps`, `Textbooks`, `Workbooks/Markschemes`, `Retrieval Companions`, `Teacher Guides`) for inward coverage and outward period-boundary fouls.
2. **Tablet Handoff & Pre-Teach Check:** On `"hi"`, `"hey"`, `"where are we?"`, or `"continue"`, read `.agents/task.md` + latest git commit and give a 3-bullet briefing (Status, Last completed, Single next step). On `"I'm about to teach [unit]"` or `"check [unit] before I print"`, run `audit_all_workbook_app_questions.cjs <unit>` (+ unit parity script), `audit_exam_strip_hygiene.cjs`, and `verify_images.cjs --unit=<unit>`, then give a 3-bullet Ready/Fix summary (applying `pupil-workbook-engine`'s *"Touch-It, Wire-It"* rule before editing legacy workbook scripts).
3. **High-Signal Output & Bold AI Model Guidance:**
   - End turns with a crisp summary, `file://` links, and **at most ONE clear next step** (1–2 sentences). Never dump multi-option essays unless asked; track rollout in `WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md` and `.agents/task.md`.
   - **Show Targeted Change Screenshots Directly:** After creating/modifying PDFs, workbooks, teacher copies, textbooks, or UI layouts, embed **2–5 crisp screenshots of ONLY modified pages** in a visual preview artifact—never tell the user to open the PDF/tab.
   - **Mandatory Bold AI Model Guidance:** Recommend next model **in BOLD**: `**Recommended AI Model: Gemini 4 Neon (Medium)**` (quick chats/single-file tweaks); `**Recommended AI Model: Orchestrator (Gemini 4 Neon High)**` (multi-file builds/redesigns/sweeps/compile loops); `**Recommended AI Model: Orchestrator (Gemini 4 Carbon Medium)**` (stuck print-geometry/architecture bugs or `/swarm` sweeps).
4. **Unit Containment, Explicit Sign-Off & Auto-Syncs:**
   - **Ask Before Editing Units:** Never rewrite, TTS-synthesize, or recompile units unprompted. Touch only the requested unit (`unitId` guards); back up to `temp_backups/`; validate JS/JSON before `node scripts/sync_unit.cjs <unit_id>` (never `npm run sync`).
   - **SOW, Glossary & Desk-Copy Freeze:** Sync `src/scheme_of_work_data.js`, `data/teacher_guidance/<unit_id>.json`, and `data/glossary/<unit_id>.json` with every unit; freeze prose/PDFs during active desk-copy windows (`schedule` cron + `.agents/task.md`).
   - **Auto Cloudflare R2 Sync:** Whenever ANY `public/audio/` (`.mp3`, `.ogg`, `timings.json`) or `public/pdfs/` (`.pdf`) file changes, run `npm run sync:audio:r2` and/or `npm run sync:pdfs:r2` (delta-uploads via gitignored `.env.r2` to `media.historyrevisionhub.co.uk`).
   - **Zero Browser-TTS Policy (Edge Neural Fallback):** NEVER wire sentences/blurbs/cards/narrations to `window.speechSynthesis` / `speakVocabWord` (1–2 word vocab pronunciation only). If Gemini Studio TTS credits exhaust, synthesize British **Edge Neural TTS** MP3s (`.venv/Scripts/python.exe` + `edge-tts`, `en-GB-SoniaNeural` / `en-GB-RyanNeural`), sync to R2, and queue Studio upgrade in `.agents/tts_backlog.md`.
   - **Auto Drive Deep Research Mirror:** Mirror every `.agents/deep_research_*.md` or `audits/deep_research/*.md` to `G:\My Drive\Antigravity Projects\Deep Research\`.

---

## 3. Specialized Skill Routing (`.agents/skills/`)
- **KS2 Textbooks & Safeguarding:** `ks2-classroom-textbook-engine/SKILL.md`
- **KS3 Textbooks (`8p/12p`) & Sync:** `ks3-classroom-textbook-engine/SKILL.md` & `ks3-publishing-engine/SKILL.md`
- **GCSE 28p Master Textbooks (Zero Maps p.3):** `gcse-classroom-textbook-engine/SKILL.md`
- **Exam Spec Word-Lock:** `exam-specification-word-lock-engine/SKILL.md`
- **Workbooks, Retrieval & Literary Companions:** `pupil-workbook-engine/SKILL.md`, `retrieval-companion-engine/SKILL.md`, `literary-companion-engine/SKILL.md`
- **Source Tours & 10-Beat Cinema Stories:** `guided-source-tour-engine/SKILL.md`, `cinema-quick-story-engine/SKILL.md`
- **YouTube (`"YouTube"`/`"YouTube update"`):** `youtube-channel-director/SKILL.md`
- **Quiz/Vocab & Release Gate:** `auto-quiz-generator/SKILL.md`, `auto-vocab-generator/SKILL.md`, `production-release-gate/SKILL.md`

---

## 4. Curricular Pillar Taxonomy & Universal Prose Standards
1. **Official 4-Tier Taxonomy:**
   - **Master Textbook:** Pure narrative anthologies (zero source boxes, vocab ribbons, exam rubrics, or `[1.3]` pills).
   - **Pupil Workbook:** Consumable spreads (Verso 5-Stage Spine + Recto writing tasks, `#000000` monochrome interior, zero Do Nows/standalone vocab drills/stem giveaways). Never use deprecated `generate_pupil_workbooks.cjs` or `generate_textbooks.cjs`.
   - **Mock Exam Papers & Mark Schemes:** Timed mocks, loose Source Booklets, separate Mark Schemes, and Grade 8/9 WAGOLLs.
   - **Master Knowledge Retrieval Companion ("Quiz Pack"):** Gen-2 `generate_retrieval_companion.cjs` booklets: KS2 `4–8p`, KS3 `8–12p`, GCSE `8–24p`, `pdf-parse`-gated, `▸`/`▸▸`/`▸▸▸` pips, per-lesson QR to `#lesson-N` on `retrieval_answers.html`, + printable `*_retrieval_answer_key.pdf` (`>= 8pt`).
2. **1-to-1 Narrative Block to Workbook Stage Invariant:**
   - `narrative_blocks`, `workbook_stages`, and `causal_domino_spine.stages` MUST align 1-to-1 (`1–5`, zero orphan intros) with noun-phrase `title`s and identical `question`/`questionHeading` across App & Workbook (`<= 82 chars`). `narrative_blocks[i]` must explicitly hold every entity, date, and causal answer needed by its Question (zero stem giveaways).
   - **Co-Adaptation Rule:** Editing `narrative_blocks[i].text` or `workbook_stages[i].question` requires updating Stage Question, Chronology Spine, `concept_widget` (`prose_hash`), Visual Story Sheet (`sync_visual_story_sheets.cjs`) & Spotlight (`public/data/stage_answers/<unit>.json`, zero `()`) in the same turn + running `sync_unit.cjs <unit>` (no `--audio`), `audit_narrative_question_answerability.cjs <unit> --strict`, `npm run audit:stages`, and `npm run audit:freshness`.
3. **Age-Calibrated Ceilings & Universal Finished-Unit Prose Lock (`audit_readability.cjs <unit_id> --strict --language-strict`):**
   - **KS2 Lower (Y3–4: `ks2_stone_to_iron_age`, `ks2_ancient_egypt`, `ks2_romans`):** `50–75w`/blk (`<= 85w`); avg `10–13` w/s (`<= 22w`); **FK `<= 12.0` (Prose FK `<= 11.5`, 3+syl `<= 10.5%`)**.
   - **KS2 Upper (Y4–6, other 9 `ks2_*` units):** `<= 92w`/blk; avg `11–15` w/s (`<= 22w`); **FK `<= 13.2` (Prose FK `<= 12.6`, 3+syl `<= 13.5%`)**.
   - **KS3 (11–14):** `65–90w`/blk (cap `105w`; Block 5 `<= 120w`), `>= 2` `<p>`/blk (`3` max Block 5); avg `12–15` w/s (`<= 25w`); **FK `<= 14.0` (Prose FK `<= 13.5`, 3+syl `<= 13.0%`)**; *"The Traditional View"* vs *"The Modern View"*.
   - **GCSE (14–16):** `75–100w`/blk (cap `115w`, zero padding floor), `>= 2` `<p>`/blk; avg `14–17` w/s (`<= 28w`; zero semicolon/em-dash marathons); **FK `<= 17.5` (Prose FK `<= 16.8`)**.
   - **Universal Finished-Unit Narrative-Block Lock (KS2, KS3 & GCSE):** NEVER rewrite OR suggest rewriting existing Studio-voiced `narrative_blocks` on any completed unit solely to chase Flesch-Kincaid / 3+ syllable metrics (`$0.00` TTS lock; historical names/spec terms naturally lift FK). Only edit prose on finished units for genuine factual/safeguarding errors, new spec points, or explicit user prose-rewrite requests.
   - **Student-Writable Law & Jargon Ban:** Ban off-spec Latin binomials/clinical jargon (*Clostridium*, *Bartonella quintana*, *hypovolaemic shock*, *femoral/brachial arteries*, *Pyrexia of Unknown Origin*, *manganese steel*, *steam autoclaves*). Introduce people, places, titles & time-jumps on first mention. Teach spec Tier-3 terms in context; ban decorative Tier-2 bloat (*syndicate, bullion, enclaves, bastions, pamphleteers, clamour, outsourcing, fiscal, austerity, titulary, supine, corvée, grandees, remission*) & US `-ize`.
   - **Oral Rhythm & Bolding Cap:** Never splice mid-sentence `—dictionary gloss—` / `, or ...,` speed bumps; keep authentic period words and let `disciplinary_glossary.js` define them. Cap bolding at `1–3` spans/paragraph (hard cap `<= 4`; `<= 5w`/span unless proper-noun title/act; never bold clauses).
4. **Counsell Storytelling & Zero AI/Edutainment Jargon:**
   - Ban corporate AI phrasing (*"Specification Mastery & Synthesis"*, *"Holistic Framework"*) and NEVER display **"Hinge"** in visible UI/print labels (use **`"Class Discussion"`** or **`"Quick Check"`**).
   - **Narrative Craft & Block-5 Landings:** Open inside concrete scenes/dilemmas in past tense (zero *"X illuminates..."*, present shifts, `&`, or flippancy on atrocities). Story enquiries advance forward Block 1→5 (zero flashbacks, out-of-period objects, or pre-chewed *"Historians argue..."* Block 5s; use thematic badges on thematic lessons). Close Block 5 (`<= 120w`) with a natural 1–2 sentence landing (*full-circle echo*, *aftermath*, *forward hinge*, or *unresolved tension*).
5. **Spec Word-Lock, Day-1 Calibration & Proactive Prompts:**
   - Register exam units in `public/data/specifications/` + `data/specifications/spec_unit_registry.json` at Step 0; match spec wording verbatim across `narrative_blocks`, `spec_trees`, and `mindmaps`, passing `audit_gcse_spec_word_lock.cjs <unit_id> --strict` before `sync_unit_studio_media.mjs`.
   - Author GCSE/KS3 models on Day 1 from `data/calibration/examiner_memory_bank.json`, enforced by `sync_unit.cjs` (`audit_model_calibration.cjs <unit_id> --strict`); treat `data/<unit>.json` as source of truth. Proactively ask/remind the user upfront if a new board/spec (Eduqas, OCR B, iGCSE, A-Level) lacks Deep Research, mark schemes, or memory-bank rules.

---

## 5. Pedagogical Architecture, Sources & Fact Grounding
1. **Do Now Spaced-Retrieval Law:** Never test current-lesson content; retrieve strictly from (a) Immediate Previous Lesson, (b) Earlier in Current Unit, and (c) Synoptic Prior Topics.
2. **3-Layer Lesson Architecture:**
   - **Layer 1:** 5 narrative blocks with paragraph indexing (`[Act.Para]`, never sentences) + Studio audio.
   - **Layer 2 (Dual-Coding & 7-Organiser Drawers):** Visual stages keep one calm side visual (alternating L/R, zero `image_context`). `concept_widget`s (`visual_organiser_engine.js`) render as collapsed full-width drawers (`Show All`, `Step-by-Step`, `Test Me`, `Enlarge`, `Class Discussion`) across **7 layouts** (`clash, domino, matrix, pyramid, continuity, ripple, scale`), `12–18w`/node with `post_stage_5` for syntheses.
   - **Layer 3:** 5 varied primary sources (`Source A`–`E`, single letters, zero `A1`/`A2`; maps `Reference Map:`) in drawers, rotating badges, 1–2 sentence answers, and **Class Discussion** prompts (zero `"Hinge"` labels or 3-part provenance boxes except Medicine P1 `"How useful"` `provenance_clue`).
   - **Multi-Perspective Voices, Dual-Naming & Imperial Gaze:** On empire, slavery, conflict, migration & social-hierarchy units, `>= 2/5` Layer 3 sources and `>= 50%` of Key Individual dossiers (`.kf-monogram` if no portrait) MUST foreground colonised, enslaved, Indigenous, female, or working-class voices—pairing contested toponyms (*Pahá Sápa / Black Hills*) in prose & `d3-geo` Atlases and interrogating colonial framing (**Edward Said’s *Orientalism*** on East–West empire). Balance science/constitutional units naturally.
   - **Layer 4:** Never reuse a Layer 2 image inside Layer 3 within the same lesson.
3. **Teacher Notes & Pedagogy Bank:** Every lesson needs root `teacher_notes`: `{ primer, objectives: [{ objective, primer, question }], delivery_plan }` (`"2-Lesson Sequence (50 mins each)"`), every `source_context` ending in **Class Discussion**. Sync pedagogical research into `src/pedagogy_data.js` (`PEDAGOGY_RESEARCH_BANK`) + `Guide_04` (`generate_guidance_manuals.cjs`).
4. **Cite-or-Silence & Reference Shelf:** Never invent service numbers, medals, or details; ground in primary records / `data/curriculum_facts_manifest.json` (`verify_curriculum_facts.cjs <unit_id>`). Extract facts ONLY from `G:\My Drive\TEXTBOOKS`—never copy non-Edexcel/legacy tariffs.

---

## 6. Visual Provenance, Archival Styling & Quality Gates
1. **Eyes-First Visual Pre-Flight & Rights Register:** Always `read_file` EVERY visual asset before captioning/questioning. **Zero AI Images & 100% Commercial Clearance:** Every Layer 2 plate, `slide_compare`, cover, and portrait MUST be commercial-cleared (`commercial_use_permitted: true`: PD, pre-1976 Crown Copyright, CC0, CC BY/SA, OGL v3.0—zero CDPA s.32; `concept_widget` SVGs are Hub IP; Layer 3 critiqued quotes use `CDPA s.30(1ZA)`). Save Wikimedia assets to `public/images/`, verify via `verify_images.cjs` + `npm run audit:provenance`, and sync `scripts/master_rights_database.json` + `generate_rights_register_pdf.cjs`.
2. **Museum-Grade Archival Presentation:** FontAwesome only in UI controls—never inside sources. Zero mock shelfmarks. Use `object-fit: contain;` on `.archival-image`; hero banners (`16:4`/`4:1`) use horizontal artifacts; portraits stay in `.kf-portrait`/`.kf-monogram`. Print SVGs require `svg g { opacity: 1 !important; }`.
3. **Print Layout, Screenshot Gate & Workbook Sync:**
   - Run `scripts/auto_calibrate_engine.cjs` before `audit_page_budget.cjs` / `check_overflows.cjs` (`0px` overflow, `>= 95%` fill).
   - **Post-Render Inspection:** Render & inspect PNGs (`p.1`, `p.N`, Verso, bespoke Rectos) via `read_file`: zero SVG label collisions, complete `d3-geo` Natural Earth continental fills (NEVER `return null`/drop Germany, neighbours, or islands into sea), **Cover Legibility Gate** (`Lora >= 9.0pt`, untruncated spec `>= 8.8pt`/`>= 7.8pt` dense, cover/back copy `>= 7.5pt`, `check_overflows.cjs --strict`), multi-perspective covers, Stage 1 worked Cornell shorthand on Enquiry 1 p.2 only, neutral print connectives, **single-layer mirrored margins (`@page { margin: 0 }`, `6mm` outer / `9mm` spine / `7mm` top-bottom), borderless open ruled lines**, `8.5mm` pitch. Pair geopolitical units with top-pill `d3-geo` Atlases; lock archive stages to their database while keeping core facts in prose.
   - **Core KS3 v2 & 8-Family Tasks (`render_interwar_ww2_workbook.cjs`):** `p.1` Cover + `N×2p` Spreads (Left: `Lesson Notes`+Key Words; Right: optional **3-Zone Open-Canvas** — `Step 1` + `Step 2` + `15.5mm` QR + **`Q`-only legend** over `15mm` `Q`-margin `8.5mm` canvas; prefer `Centrepiece Source Halo`/paired extracts with `1–2` deep Qs; mirror in `ks3_thinking_lab_preview.js`; `0` `< 50mm` thumbs, `0` fact-leaks, **100% blank `d3-geo` outline mono maps (`0` boxes/dots/labels)**, `0` `[X.Y]` on Right prompts, `>= 5–6` lines/side) + `2p` Write-Up/Museum + Back Cover. Zero carousels or `live_thinking_lab.js` polling.
   - **Workbook Upgrade Protocol:** (1) Show OLD workbook screenshots, (2) pitch Right-Page Task & graphic lesson-by-lesson for sign-off, (3) update `data/<unit_id>.json` FIRST & sync web app (`sync_unit.cjs <unit_id>`), (4) update `C:\Users\fives\Desktop\WORKBOOK_UPGRADE_JOBS.md` + `WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md`.
4. **Mobile (`390px`, `CLS = 0`) & `/swarm` Hygiene:** No duplicate back buttons or multi-card intros; use 1-line `<details>` + sticky toolbars/audio. Flatten cards `<= 768px` (`7–10` w/line, `hyphens: none`, `padding-bottom >= 96px`), FA6 Free icons only, zero `*...*`. On `< 933px` (`body.hh-mobile-pupil-mode:not(.staff-mode-active)`), hide `#enrichment-section`, PDFs, teacher sales footers, and SEN/projector buttons; pupil labels (`Gap Fill`, `Quick Recall`, `Story Cards`, `Review Mistakes`); `>= 16px` inputs; lock card heights + `margin-top: auto`. Isolate `/swarm` edits in `data/<feature>/<unit_id>.json` sidecars synced wrapper-safely and refresh `audio_hashes.json` on HTML-tag normalizations (`$0.00` TTS).
5. **Video & BBFC Safeguarding:** Educational sources only (BBC, Pathé, IWM, USHMM, Yad Vashem, ERA, museums—zero trailers). BBFC: KS2 (`U`/ed); KS3 (`U`/`PG`/`12A`); GCSE (zero `18`). Never invent `start_sec`/`end_sec`.
6. **KS2 Safeguarding & Child-Friendly UI (`ks2_*`, Ages 7–11):**
   - **Safeguarding Fence:** In `ks2_*`/`?portal=ks2` (Staff Mode OFF), Global Search (`Ctrl+K`), Arcade switchers, and Mobile chips MUST exclude KS3/GCSE atrocity/exam items (*Shoah*, *Weimar*, *CME*, `Exam`/`1 Exam Q`).
   - **Trading Cards (`<= 35w`) & Calm Read:** Render compact **"Who Was This?"** cards (`[🔊 Say Name]`, *Who They Were*, *Famous For*, *Cool Clue*, `[🔊 Read Card Aloud]`) under `"People Who Shaped the Story"`; click/tap popovers only (`<= 2`/blk inline vocab); 1-tap **`Calm Read`** (`body.hh-calm-reading-mode`).
   - **Child-Friendly Copy & Arcade:** **`Easy Read`** & **`Page Tint`** (never `SEN`/`Overlay`); upright 2-sentence **"What We Will Discover"** + `[🔊 Listen]`; Detective source badges (*Can We Trust This Clue?*, *What Can We Work Out?*, collapsed `🏛️ Museum credit`); amber **`Practice Boost / Tricky Questions`** (`KS2 Check My Answers`); KS2 Arcade (*Secret Word Detective*, *90s Clock Challenge*, *True or Trick?*); **`Story Timeline`**; default **3-Ring Simple View** Mind Maps (`🔍 Extra Clues`).
