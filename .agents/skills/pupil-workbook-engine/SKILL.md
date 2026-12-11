---
name: Pupil Workbook Engine
description: Unified Gold Standard reprographic and pedagogical standard for KS3 and GCSE (Edexcel 9-1) A3 saddle-stitch double-page pupil workbooks, exam tariffs, Dual-Pathway timelines, and Exercise-Book Verso spines.
---

# Unified Pupil Workbook Engine (KS3 & GCSE Gold Standard)

## Trigger
Activate this skill whenever creating, modifying, auditing, or compiling any printed Pupil Workbook (`scripts/render_*_workbook.cjs`, `pupil_workbook.html`) across Key Stage 3 or GCSE (Key Stage 4).
**Strict Prohibition:** Never run the deprecated legacy monolith `scripts/generate_pupil_workbooks.cjs`.

---

## 1. Chromatic, Cover & Reprographic Geometry
1. **Saddle-Stitch Multiples of 4 Pages:** Every physical booklet must compile to an exact multiple of 4 A4 portrait pages (`16`, `20`, or `24` pages = `4`, `5`, or `6` folded A3 sheets) so every lesson sits on a flat facing **Double-Page Spread (Left Verso + Right Recto)**.
2. **Pages 1 & Back Cover (Color Covers) via `scripts/components/render_standard_cover.cjs`:**
   - **Commercial Customizer Hook:** Enclose `<span class="school-brand-target">The History Department</span>` inside `data-department-name="The History Department"` so purchasing schools can stamp covers via `?school=...` or `SCHOOL_NAME`.
   - **Responsive Artwork Aspect-Ratio Gate (`detectArtworkAspectRatioSync`):**
     * **Landscape (`>= 1.15`, `top-showcase`):** `89–90mm` full-width cinematic top plate (`object-fit: contain`) + dual-column analytical deck underneath.
     * **Portrait (`< 1.15`, `split-column`):** `70mm` split grid with `118–122mm` framed portrait plate (`object-fit: contain`) + vertical analytical deck.
   - **Cover Pedagogical Components:** 4 Core Features, 3-Pillar Visual Matrix, Disciplinary Significance Anchor, Targeted Hinge Question, Museum Provenance Strip, Pupil Info (`Name`, `Class`, `Teacher` — zero target grades on KS3 covers), and dynamically padded Course Specification Table (`>= 98%` fill, `0px` overflow).
3. **Pure `#000000` Monochrome Interior (Pages 2 to `N-1`):**
   - Strictly `#000000` text, borders, and ruled lines on `#ffffff` (subtle `#f8fafc` tint only where required). Eliminate interior navy (`#0f284e`), green, or amber fills to prevent school photocopier dithering.
4. **Universal Narrow Mirrored Margins & Open Exercise-Book Ruled Lines (Gold Standard — Apply to All Future Workbooks, incl. First British Empire):**
   - **Single-Layer Mirrored Page Margins (Zero Double-Stacking):** Set `@page { size: A4 portrait; margin: 0; }` with full-size `.page { width: 210mm; height: 297mm; }`, applying asymmetric mirrored padding: **Verso (`.verso-page`)** `padding: 7mm 9mm 7mm 6mm !important;` (`6mm` outer edge, `9mm` inner spine gutter) and **Recto (`.recto-page`)** `padding: 7mm 6mm 7mm 9mm !important;` (`9mm` inner spine gutter, `6mm` outer edge). Never stack an `@page` margin on top of `.page` horizontal padding.
   - **Borderless Open Ruled Lines (Zero Vertical Side Box Walls):** Never trap handwriting lines inside closed outer rectangles on Verso note canvases, Recto exam/task answers, Consequence Drills, or Continuation/DIRT pages. Close prompt/method cards *above* the writing space and let horizontal ruled lines run open across the full `~195mm` content width (on Verso notes, keep only the clean vertical left cue/date margin rule, e.g. `16mm` GCSE / `35mm` KS3 Cornell, with zero outer left/right/top/bottom box walls).
   - **Uniform `~8.5mm` Pitch Without Line Trimming & Unboxed Mark Labels:** Do not use `data-trim-lines` to delete rows and stretch the remaining lines; fill available height at `8.5mm` pitch so pupils gain maximum writing capacity and identical line spacing across Verso and Recto. Keep top-right `Mark:   / 4` and `Mark:   / 8` labels clean bold text without enclosing boxes or grey fills so teachers can write marks freely.
5. **Mandatory Front & Back Cover Typography, Auto-Sizing & Legibility Floor:**
   - **Front Cover Blurb (`Lora` Serif Auto-Fit):** Set front-cover overview blurb paragraphs in **`Lora`** serif (fallback `Georgia`) inside `[data-cover-hero-right]` / `[data-cover-blurb-box]` and auto-size dynamically via `autoFitCoverTypography()` (`getCoverAutoFitScript()` in `scripts/components/render_standard_cover.cjs`) to **`9.0pt–11.4pt`** (`<= 52px` dead void above `[data-cover-key-question]`).
   - **Untruncated, Auto-Sized Topic Checklist:** Never truncate Pearson Edexcel / AQA Topic Checklist bullets with `…` or `...`. Auto-size `[data-cover-checklist-box]` via `autoFitCoverTypography()` to **`>= 8.8pt`** (`<= 7` bullets) or **`>= 7.8pt`** (`>= 8` dense Section A bullets) with full vertical distribution (`height: 100%`).
   - **Minimum Readable Copy Floor (`>= 7.5pt`):** All readable Front & Back Cover body copy (Exam Guide cards, Progress cards, Anchor Dates, Parent/Carer banner, DIRT headers/labels) MUST stay **`>= 7.5pt`** (target `7.9pt–9.0pt`), with `[data-backcover-page]` DIRT writing lines (`[data-dirt-line]`) absorbing residual whitespace cleanly (`0px` overflow).
   - **KS3 Cover Display Polish & Auto-Fill Standard (`WBK-10`+):** Pin `[data-cover-blurb-box]` flush to the top (`justify-content: flex-start`) so `autoFitCoverTypography()` scales `Lora` blurb (`9.0pt–12.6pt`) and expands line-height/gap to eliminate both top and bottom dead voids above `[data-cover-key-question]`. Tag 2-line Enquiry Directory rows (`data-cover-enq-title`, `data-cover-enq-q`, `data-cover-enq-pages`, `data-cover-enq-cell`, `data-cover-enq-chk`) so the Enquiry Directory auto-scales cleanly to fill the table; prefer crisp self-hosted `Outfit` 800 + `JetBrains Mono` cover mastheads/badges on modern/geopolitical KS3 studies.

---

## 2. Verso (Left Page): Chronological Inquiry Spine Architectures
Every lesson Verso page pairs 1-to-1 with the 5 `narrative_blocks` (`[X.1]`–`[X.5]`), rotating high-cognitive question stems (`What factors led to...`, `In what ways did...`, `What forced...`, `To what extent...`). Two approved Verso templates:

### Template A: Standard 5-Stage Boxed Spine
- 5 stage blocks (`flex: 1`) with single-line stage banners (step badge, date, rotated question stem, `paraRef` badge) and 5–6 ruled note-taking lines (`~172mm` width).
- Left Trigger Column (`26mm`–`44mm`): **Spec-Anchored Triad** drawn strictly from the approved revision guide (zero off-spec niche jargon) enforcing the **Zero-Echo Filter** (never repeat words already in the stage banner) across 3 levers: (1) Concrete Evidence, (2) Causal Friction, (3) Significance/Outcome.

### Template B: Shoah Sandbox Exercise-Book Verso (Streamlined Canvas)
- **Top Compact Reference Card:** *5 Core Inquiry Questions • Chronological Roadmap* (Questions 1–5; zero printed trigger-word boxes—triggers remain naturally embedded in lesson prose).
- **Main Writing Canvas:** Authentic British Exercise Book Canvas (`25` uninterrupted ruled lines at `~8.0mm` pitch) with a clean **`26mm` vertical left margin rule**, placing stage badges (`[1]`–`[5]`) and dates inside the margin every 5th line.

### Template C: Canonical KS3 2-Page Open Cornell Spread (`scripts/components/render_ks3_cornell_spread.cjs` — MANDATORY FOR ALL KS3 ROLLOUTS)
- **Single Shared Component (Zero Drift):** Every KS3 4-page-per-enquiry workbook (`WBK-02`–`WBK-12`, `WBK-06`) MUST import `renderKs3CornellSpread` + `getKs3CornellSpreadCss` from `scripts/components/render_ks3_cornell_spread.cjs` instead of hand-rolling Cornell HTML.
- **Strictly Banned Pattern:** NEVER split stages into spaced/interleaved horizontal bands mid-canvas (`STAGE 1` / `STAGE 2` / `STAGE 3` on p. 2, `STAGE 4` / `STAGE 5` on p. 3). Always group ALL 5 stage questions together in ONE top box.
- **Left Verso (`Page P` — Pure `#000000` Monochrome):** Clean header + bold title + italic Big Enquiry Question + `13mm` top-right Lesson QR (`renderVersoLessonQr`), followed by **ONE solid-black-header `5-STAGE NARRATIVE ROADMAP • PARAGRAPHS [X.1]–[X.5]` box** listing all 5 questions on dotted dividers, and an **uninterrupted borderless Open Cornell Canvas** (no vertical outer box walls; `35mm` left fold margin rule; fixed `8.5mm` rows, `flex: none`).
- **Mandatory Enquiry 1 (Page 2) Worked Cornell Example ("I Do" Training Wheel) & Enquiry 2+ Cue Fadeout:** Pre-populate **Lines 1–3 ONLY** on **Enquiry 1 Page 2** (`workedStage1Model`) with concise cue-margin triggers on the left and italic telegraphic shorthand (`→`, `=`, `[MODELLED STAGE 1 EXAMPLE]`) on the right. Show `"Jot [1.1]–[1.5], Dates & Recall Cues in Left Margin"` and `(Fold)` cue hints ONLY on Enquiry 1; fade them out from Enquiry 2 onward (`render_ks3_cornell_spread.cjs`), leaving Lines 4+ on Page 2 and 100% of Enquiries 2+ clean and blank.
- **Open Write-On Slots & Side-by-Side Dual-Voice Extracts (Zero Box-in-a-Box):** Keep percentage/score blanks (such as Causal Pie `%` slots) as spacious open underlines (`~14mm`) rather than cramped boxes inside boxes; for dual-voice underlining tasks, render two side-by-side primary source cards (`grid-template-columns: 1fr 1fr`) with fuller verbatim extracts and an explicit per-card underlining prompt.
- **Right Recto (`Page P+1` — Seamless Continuation):** Single-line continuation bar (`← Refer to 5-Stage Roadmap on Facing Page P`), uninterrupted borderless `8.5mm` continuation Cornell rows (`~28` rows), and a compact pure `#000000` **`ESSENTIAL TIER-3 VOCABULARY • TICK EACH TERM USED IN YOUR NOTES`** checkbox bar + 1-line 2-Min Fold Check at the base (zero heavy definition grids or duplicate summary boxes on `P+1`).

---

## 3. Recto (Right Page): Pedagogy-First Thinking Labs & Zero-Giveaway Scaffolding
1. **Multi-Perspective Cover Balance (Anti-Triumphalism Rule):**
   - Imperial, colonial, and conflict workbook covers MUST NEVER feature a lone British general/colonial governor that reinforces a single imperial viewpoint. Pair perspectives in a **Dual-Perspective Archival Diptych** (e.g. corporate imperial power alongside an enslaved/colonised eyewitness or resistance leader) so subaltern and unheard voices frame the unit from Page 1.
2. **Topic-Led Open-Ended Recto Toolkit (Fixed Shell, Free Thinking Graphic — 100% Self-Contained in Print):**
   - Never force heavy extended essays onto every KS3 Recto page, and **never restrict units to a closed repeating menu of 7 archetypes**. Keep the physical shell identical across all lessons (header, `Bridge From Left Page`, neutral connectives bar, uniform `8.5mm` ruled pitch), while choosing the top thinking graphic purely from the second-order historical concept of that specific lesson (e.g. *Causal Pie*, *Diamond-9*, *Priority Pyramid*, *Change/Continuity Thermometer*, *Living Tension Graph*, *Clash of Historians + `R`/`B`/`[X]` Judgement Bar*, *Cross-Reference Source Matrix*, *5Rs Significance Wheel*, *Consequence Web*, *Before/After Grid*, *Annotated `d3-geo` Map + Source*, *Myth vs Reality Table*, or *Milestone Essay* for capstone lessons).
   - **Decoupled Live Collaborative Thinking Labs & Separate War Rooms:** Do NOT build one-off multiplayer sync code for every bespoke printed recto. Keep `src/live_thinking_lab.js` as a small, rock-solid library of ~6 reusable smartboard consensus engines (*0–10 Judgement Bar*, *Causal Pie*, *Priority Pyramid*, *Living Graph*, *Source Clause Highlighter*, *Myth/Statement Poller*) wired selectively onto the **2–3 peak debate lessons per unit** (explicitly tagged in Teacher Mode / SOW, and `0` on solemn units such as `the_shoah`). Keep `src/live_war_room.js` strictly separate from workbooks as occasional flagship crisis simulations.
3. **SEND-Friendly Typography & Millimetre-Consistent Handwriting Pitch:**
   - Use clean, upright **SEND-friendly `Inter` sans-serif** across prompts, primary source extracts (`>= 9.2–9.5pt`, `line-height >= 1.4`), historian interpretations, and tables—avoiding small italic serif blocks that strain dyslexic and lower-attaining readers.
   - **Strict Uniform `8.5mm` Line Spacing Across Verso & Recto:** Every handwriting line on both left and right pages (`.cornell-row`, `.wb-ruled-line`) MUST lock to an identical fixed height (`height: 8.5mm; flex: none;`). Never use `flex: 1; justify-content: space-between;` on line stacks, which stretches fewer lines into uneven giant gaps.
4. **Zero Answer Giveaways in Print vs Rich Scaffolding in App (`scripts/components/render_ks3_extended_writing_recto.cjs` — MANDATORY):**
   - **Single Shared Component (Enforced by Code Gate):** All KS3 Gold-Standard workbooks (`WBK-01`–`WBK-12`, excluding solemn `the_shoah`) MUST import `renderKs3ExtendedWritingRecto` + `getKs3ExtendedWritingRectoCss` from `scripts/components/render_ks3_extended_writing_recto.cjs`.
   - **In Print (Extended Writing `P+3` Recto):** Question stem + `Bridge` pill + **ONLY 1-line content-neutral `Analytical Connectives:`** matched to the essay stem (`Explain why` / `Narrative account` / `How far do you agree?`) + `26mm` `Para / Plan` margin over uniform `8.5mm` lines. Strictly **ZERO printed `Word Bank:` chips, `Structure Strip` PEEL plans, or stimulus giveaways** (enforced automatically by `scripts/audit_writeup_grounding.cjs --strict` via `PRINT_SCAFFOLD_GIVEAWAY` and `CONNECTIVE_MISMATCH`).
   - **In the Digital App (`lesson.tasks` + `lesson.essay_planning`):** Provide rich teacher-projectable and home-revision support (`structure_strip`, `evaluative_criteria`, `sentence_starters`, tap-to-hear `word_bank`, `2×2` Agree/Disagree Milestone Essay Planning Matrix, and Greater Depth WAGOLL `model_answer`).

---

## 4. Center-Spine Specification Mind-Map Canvas, Exercise Notes & Back Cover
1. **Pages 2–3 Center-Spine Specification Mind-Map Canvas (Zero Giveaways, Edge-to-Edge):**
   - **Continuous Vertical Spine:** Render a continuous `2.5px` `#000000` vertical center line down the middle of Pages 2 and 3 (`left: 50%; transform: translateX(-50%)`).
   - **Centered Executive Specification Pills:** Solid `#000000` rounded pills (`box-shadow: 0 0 0 6px #ffffff` halo over the spine) containing a `#ffffff` date badge, exact Pearson Edexcel specification turning point title, and `(Key Topic X.Y)` tag (3–4 nodes per page).
   - **Zero Giveaways & Zero Lined Boxing:** Strictly NO summary paragraphs under pills, NO AI jargon labels (*"Decisive Mechanism"*), and NO dashed or solid enclosing boxes—leave 100% open white paper edge-to-edge so pupils can branch mind-maps freely to the margins.
   - **Specification Branch Cues & Web App Synergy:** Flank each pill with concise uppercase directional cues (`◂ Left Spec Theme` / `Right Spec Theme ▸`) rendered in **100% pure `#000000` black** (zero `#777`/`#888` grey text or `opacity` knockouts that dither or drop out on school photocopiers), and direct pupils in the top masthead + lesson bottom mission strip to use the app's **Consolidate Station** to retrieve keywords and populate their mind-map at the end of each lesson.
   - **Ethical Exception (*The Shoah*):** `public/units/the_shoah/pupil_workbook.html` retains its *"Six Lives: Micro-Histories of the Holocaust"* centrefold untouched.
2. **British Exercise Notes Spread (Pages `N-2` & `N-1`, e.g. P14–15):**
   - Left notes page: Clean header `"General Notes"` (or Key Topic Notes) + `26mm` vertical margin rule + `28–32` full-width ruled lines.
   - Right notes page: Uncluttered full-page blank ruled lines canvas with `26mm` margin and zero instructional clutter boxes.
3. **Outside Back Cover (Page `N`, e.g. P12 / P16 / P20 / P28 — Editorial Progress, Home Read-Aloud & Commercial White-Label Customizer):**
   - **Zero Skyscraper Spreadsheet Grids:** Never use tall empty vertical score columns or repetitive per-lesson teacher comment boxes.
   - **KS3 Home Read-Aloud Passport + Vertically Aligned Band Tracker (Gold Standard for `WBK-02`–`WBK-12` & `WBK-06`):**
     * **Top Identity Bar:** `PUPIL NAME` | `CLASS` on the left, paired with a pixel-aligned far-right **`TARGET BAND (TICK)`** column (`Em | Em+ | Ex | Ex+ | GD`) aligned vertically above every enquiry row below so pupils/teachers see at a glance whether ticks sit below, on, or above target.
     * **3-Zone Canonical Enquiry Cards (Single-Source-of-Truth via `resolve_unit_enquiries.cjs`):** Left zone shows verbatim canonical Enquiry Title + Enquiry Question (100% matched to App, Textbook Cover & Workbook Front Cover) plus `☐ Story` title, `Quiz: /3`, and `Parent / Carer Initials`; middle zone docks the **Literary Companion `STORY` QR** directly beside Parent Initials (zero duplication of in-booklet lesson QRs); far-right zone holds the aligned **`WORKING BAND`** 5-box tick column (`Em..GD`).
     * **Single Sustainable Unit Checkpoint & Green-Pen DIRT Panel:** Compact 5-band descriptor key (`>= 7.5pt`), `OVERALL UNIT BAND` circle-pills, 2-line `WWW` & `EBI` (works for once-per-unit marking or Whole-Class Feedback), 3-line `Pupil Green-Pen Response`, `Focus Enquiry Checked`, `Effort`, and `Teacher Sign & Date`, followed by **Six Defining Dates to Know Cold**.
     * **Commercial White-Label Customizer (`?school=`, `?logo=`, `?grading=`):** Default KS3 compiled PDFs use standard UK DfE-style `Em | Em+ | Ex | Ex+ | GD` bands (100% school-neutral). Tag all school-customizable nodes with `data-department-name` / `data-ks3-scale` so purchasing schools (or future white-label school subdomains) can override school name, crest/logo, and grading scale (`?grading=5-band|9-1|mastery|blank`) at print/render time without duplicating the codebase.
   - **GCSE Editorial DIRT Back Cover (Section A/B & Paper 2/3):** Sleek horizontal lesson progress cards with `10-Q Quiz` QRs, single Whole-Topic Teacher Feedback & Green-Pen DIRT panel, Six Anchor Dates to Know Cold, and calm *"How Parents & Carers Can Help in 5 Minutes a Week"* footer with Full Unit Hub QR.

---

## 5. Pearson Edexcel GCSE Specification Tariff Guardrails
1. **Paper 1 — Medicine in Britain & Western Front (`edexcel_medicine`):**
   - *Section A (Western Front):* `Q1(a)` & `Q1(b)` Describe one feature `[2m + 2m]`; `Q2(a)` Utility of Sources A & B `[8m]` (include Medicine-only `provenance_clue` scaffolding for author/audience/motive); `Q2(b)` 4-Step Follow-Up `[4m]` (never omit).
   - *Section B (Thematic c1250–Present):* ZERO feature questions. Only `Q3` Similarity/Difference `[4m]`, `Q4` Explain why `[12m]`, `Q5/Q6` Essay `[16m + 4m SPaG]`.
2. **Paper 2 Period Study — Conflict in the Middle East (`cme_new`):**
   - **Strictly 32 marks across 3 question types (ZERO 12-mark questions):** `Q1(a)/(b)` Two Consequences `[4m + 4m]`; `Q2` Analytical Narrative `[8m]`; `Q3` Two Importance questions from three `[8m + 8m]`.
3. **Paper 2 B1 — Early Elizabethan England (`eee`):**
   - **100% Factual Recall (ZERO primary sources, ZERO interpretations):** `Q1(a)/(b)` Two Features `[2m + 2m]`; `Q2` Explain why `[12m]`; `Q3` Statement Essay `[16m + 4m SPaG]`.
4. **Paper 3 Modern Depth — Weimar & Nazi Germany / USA (`weimar_nazi_germany`, `usa`):**
   - 4-4-4-4 balance across Key Topics: `Q1` Inference `[4m]` + `Q2` Explain why `[12m]`; `Q3(a)` Utility `[8m]`; `Q3(b)` Difference `[4m]` + `Q3(c)` Why different `[4m]`; `Q3(d)` Interpretation Essay `[16m + 4m SPaG]`.
   - Layer 3 digital/source sets must blend 7 authentic media types (written extracts, event photos, cartoons, posters, state decrees, banknotes/artefacts, fine art—zero passive portrait headshots).
5. **Exam Question Provenance Pills:** Tag every GCSE practice question with official session (`Edexcel June 2023`, `.exam-provenance-pill.past`), `★ High-Yield Forecast` (`.forecast`), or `Unexamined Spec Target` (`.unexamined`).

---

## 6. Mandatory Before/After Approval Gate, Automated Audit & Desktop Tracker Sync
- **Step 0 — Mandatory Before/After Preview & Right-Page Task Sign-Off (Before Editing Anything):** Whenever creating or upgrading ANY pupil workbook (and especially KS3 First Empire `32p` rollouts), you MUST pause BEFORE editing code or compiling and present to the user:
  1. **The Old Workbook:** Render/show screenshots or a clear visual summary of the current workbook's Front Cover, Verso, Recto, and Back Cover.
  2. **The Intended Improvements (Lesson-by-Lesson Recto Pitch):** List the exact planned upgrades—and for every KS3 lesson, explicitly name the proposed **topic-led Right-Page Deep Thinking Task & visual graphic** (e.g. *Causal Pie*, *`d3-geo` Map*, *Living Tension Graph*, *Clash of Historians*, *Priority Pyramid*, *Myth vs Reality*) so the user can double-check the pedagogy and visual variety before you build.
  3. **Wait for Explicit Approval:** Do not edit compiler scripts or generate PDFs until the user approves or tweaks the proposed tasks.
- **Single-Source-of-Truth Workbook ↔ Web App Task Sync ("Touch-It, Wire-It" Rule):**
  - **Content vs. Layout Split:** Historical content (stage questions, exam stems, Sources A–D, images, captions, model answers) belongs exclusively in `data/<unit_id>.json`. Workbook renderer scripts (`scripts/render_*_workbook.cjs`) hold print-layout chrome only (margins, quips, connectives, line pitch, image sizing).
  - **No Big-Bang Rewrites / Mandatory On-Touch Migration:** Do NOT mass-refactor untouched frozen legacy workbooks. Instead, whenever ANY legacy hardcoded workbook (`render_*_workbook.cjs`) is next opened for edits or reprints, convert its exam/task data loading to read directly from `data/<unit_id>.json` as Step 1 before adding or modifying tasks.
  - **Edit JSON First, Never Script Alone:** Never edit a workbook task in a compiler script alone. Always update `data/<unit_id>.json` (`lesson.tasks` / `exam_practice` + exact workbook page refs) FIRST, run `node scripts/sync_unit.cjs <unit_id>`, and ensure `node scripts/audit_exam_strip_hygiene.cjs` and unit parity audits pass so the printed workbook and web app never drift apart.
- **Mandatory Post-Render Visual Inspection (Eyes-First Gate):** DOM `0px overflow` and `pdf-parse` page-count checks are necessary but **never sufficient**—before reporting any new or redesigned workbook complete, you MUST render PNG screenshots of the **Front Cover (`p.1`)**, **Back Cover (`p.N`)**, a Verso page, and **every bespoke Recto page** via Puppeteer and inspect them literally with `read_file` to verify: (a) zero overlapping SVG labels/axes, (b) authentic `d3-geo` cartography, (c) identical handwriting line pitch across Verso and Recto, (d) SEND-legible font sizes (`>= 9.0pt` `Lora` blurb, untruncated auto-sized spec checklist, `>= 7.5pt` cover/back-cover body copy), and (e) balanced visual hierarchy.
- **Automatic Desktop Reminder & Tracker Sync:** Immediately upon completing any workbook upgrade, automatically update **`C:\Users\fives\Desktop\WORKBOOK_UPGRADE_JOBS.md`** (`⬜ PENDING` → `✅ DONE` with verified page counts/sizes) AND **`WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md`** so the user never has to track progress from memory.
- Run `scripts/auto_calibrate_engine.cjs` / `autoFitCoverTypography()` in Puppeteer before `node scripts/audit_page_budget.cjs` / `node scripts/check_overflows.cjs --strict` (`0px` overflow, `>= 95%` fill, zero Cover Legibility/Blurb-Void/Truncation Gate failures) and verify physical page count via `pdf-parse`.
- Output strictly ONE canonical PDF (`public/pdfs/<unit_id>_pupil_workbook.pdf` or approved KT/master volume in `src/verified_pdf_manifest.js`—zero untracked alias clones).

