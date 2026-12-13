---
name: KS2 Classroom Textbook Engine
description: Publishing standard and automated compiler engine for authoring, styling, and compiling Key Stage 2 companion classroom textbooks as pure, high-legibility narrative reading anthologies (Single Wide-Margin Column Model, 8-Page and 16-Page A3 Saddle-Stitch formats).
---

# Key Stage 2 Classroom Textbook Engine

## Core Philosophy: The Textbook vs. The Workbook
A **Key Stage 2 Classroom Textbook** is a durable, multi-year classroom resource that stays in the school. It is NOT a consumable student workbook.
- **The KS2 Pupil Workbook:** The pupil's personal workspace containing retrieval grids, vocabulary scaffolds, primary source forensic analysis, ruled writing lines, and teacher feedback ledgers.
- **The Interactive Web Application:** The multimedia digital portal containing audio narrations, interactive flashcards, self-marking retrieval quizzes, and primary source galleries.
- **The KS2 Classroom Companion Textbook:** The pupil's shared continuous reading text. Its sole purpose is **immersive, high-legibility, narrative reading** during teacher-led guided reading, paired reading, and choral reading.

---

## 1. Zero-Clutter Pure Narrative Mandate
To ensure the reading experience is clear, accessible, and developmentally calibrated for Key Stage 2 pupils (Years 5–6, ages 9–11):
1. **NO Primary Source Plates in Prose:** All primary sources, document excerpts, and visual artifact plates belong strictly in the web application and pupil workbook.
2. **NO Vocabulary Ribbons:** Vocabulary definitions belong in the web application and pupil workbook tasks. Do not crowd the textbook margins with glossary strips.
3. **NO Writing Tasks or Synthesis Prompts:** Writing tasks, short-answer questions, and drawing frames belong in the pupil workbook.
4. **NO QR Codes or Student Tracking Ledgers on Back Covers:** Because textbooks stay in the classroom, mobile quiz QR codes are redundant and must NOT appear on the back cover.
5. **Exact 1:1 Verbatim Fidelity to App Data:** All prose must be read dynamically from `units/<unit_id>/data.js` (`narrative_blocks`). No words, dates, or historical arguments may be modified or fabricated. Paragraph tags (e.g. `<span class="para-ref">[1.1]</span>`) are cleaned to prevent duplicate numbering against section headers (`[X.1] TITLE`).

---

## 2. High-Legibility Single Wide-Margin Column Typography Standards
For Key Stage 2 pupils, eye-tracking between narrow columns causes visual fatigue and saccadic regressions. Page real estate is dedicated entirely to accessible, open-measure reading:
- **Layout Architecture:** **Single Wide-Margin Column** (`max-width: 138mm`–`145mm`, centered with generous `26mm`–`32mm` side margins).
- **Line Measure (Characters Per Line):** Exactly `55`–`68` characters per line—the evidence-based gold standard for primary reading fluency (EEF, National Literacy Trust).
- **Body Font Size:** **`12.5pt` to `13.8pt`** (Lora serif, never below `11.5pt`).
- **Line Height (Leading):** **`1.65` to `1.78`** for effortless finger-tracking and ruler-guided reading.
- **Paragraph Spacing:** **`12px` to `16px`** margin between block sections (`.block-section { margin-bottom: 14px; }`), with tight `3.5px` spacing within subsections.
- **Historical Actors & Concepts:** Key individuals, dates, and turning points are bolded directly in the prose for visual anchoring.
- **Column Clearance Guardrail:** Typography must be calibrated so that every page ends with positive clearance (`>= +10px`) above the running footer line, preventing trailing sentence spillovers or footer collisions.

---

## 3. Reprographic Architecture Models (Multiples of 4 Pages / A3 Saddle-Stitch)

### Model 1A: 8-Page Master Classroom Textbook (2 Folded A3 Sheets)
*For compact KS2 units (5 enquiries).*
- **Page 1: Master Front Cover** — Top Masthead (`THE HISTORY REVISION HUB • KEY STAGE 2 DISCIPLINARY CLASSROOM TEXTBOOK`), Date Pill & Main Title in `Cinzel` 900, Hero Artwork Plate with archival caption, Canonical Narrative Overview in Playfair Display italic, and 5-Enquiry Scheme of Learning Directory.
- **Page 2: Master Chronological Milestone Spine** — 10–12 defining causal milestones along a vertical spine with dates and titles.
- **Pages 3–7: Five Canonical Enquiries (1 Full Page per Enquiry)** — Single Wide-Margin Column with section headers `[X.1]` to `[X.3]`, calibrated `12.8pt`–`13.8pt`.
- **Page 8: Master Knowledge Retrieval Quiz Back Cover (20–25 Questions)** — 5 Enquiry Quiz Cards (4–5 questions each) in clear, accessible typography. Zero answers printed.

### Model 1B: 16-Page Master Classroom Textbook (4 Folded A3 Sheets)
*For comprehensive KS2 units (10 lessons, e.g. World War II & The Home Front).*
- **Page 1: Master Front Cover** — Natural landscape hero plate (zero black pillarbox blocks), pupil-facing `KEY ENQUIRY QUESTION` banner, 2-paragraph Historical Overview card, and 10-Lesson Table of Contents Directory (`Lesson 1:` to `Lesson 10:`, zero `E01`/`EQ1` cryptic codes).
- **Page 2: Inside Front Cover — "Your Learning Journey"** — 100% pupil-facing for 8–11 year old children (zero teacher primer jargon), 10 child-friendly narrative blurbs (~45–55 words each).
- **Page 3: Master Chronological Turning Points Highway** — 12 defining causal milestones with vertical timeline spine, circular node dots, and date badges (**strictly zero `Ref [X.Y]` tags**).
- **Pages 4–13: Ten Canonical Lessons (1 Full Page per Lesson)** — Single Wide-Margin Column (`max-width: 162mm`, calibrated `11.5pt`–`13.0pt` Lora serif), pure continuous narrative reading.
- **Pages 14–15: Master Knowledge Retrieval Quiz (Facing Double-Page Spread — 60 High-Yield Questions)** — 60 recall questions across both facing pages (30 per page), **strictly zero student write-in scorecards**, zero answers printed.
- **Page 16: Master Back Cover — Historical Vocabulary Bank & Core Concepts** — 10 Foundational Key Terms (1 per lesson) with child-friendly labels (`Real Clue:` / `Why It Changed History:`) + Synoptic Big Picture Thinking Box.

### Model 1C: 16-Page Illustrated KS2 Classroom Textbook (4 Folded A3 Sheets, `ks2-illustrated-v4`)
*Canonical standard for unfrozen 6-lesson KS2 units (benchmark: `ks2_stone_to_iron_age`, ages 7–8+).*
- **Engine & Production Compiler:** [`scripts/components/ks2_illustrated_textbook_engine.cjs`](file:///c:/Projects/the-history-revision-hub/scripts/components/ks2_illustrated_textbook_engine.cjs) + `node scripts/render_ks2_illustrated_textbook.cjs <unit_id> [--screenshots]`. Hard freeze guard blocks `ks2_ww2`.
- **Dual Asset Modes:** `embedAssets: 'web'` outputs `< 300 KB` lightweight HTML (root-relative `/fonts/lexend-*.woff2` and `/units/<unit>/assets/*`) mirrored to `public/units/<unit_id>/textbook.html` and `units/<unit_id>/textbook.html` for `src/digital_textbook_reader.js` (`makeKs2SixteenPageIllustratedBook` / `ks2_16p_illustrated`); `embedAssets: 'inline'` applies `sharp` (`maxDim: 1400`, JPEG q86 / PNG level 9, preserving original portrait aspect ratios) + inline base64 `Lexend` for deterministic offline Chromium PDF output (`public/pdfs/<unit_id>_textbook.pdf` and `public/pdfs/<unit_id>/<unit_id>_textbook.pdf`).
- **Age-Calibrated Typography & Layout Rules:** Self-hosted `Lexend` (`400–700`, `12.5–13.0pt` story prose, `0` Cinzel, `0` italics, `0` uppercase headings); `>= 10.0pt` everywhere on Pages 14–16; `>= 9.5pt` inside native print graphics/maps.
- **Page 1 (Front Cover):** Single overarching unit Big Question + hero plate + `2×3` short chapter titles (`Lesson 1–6`, dates, pages) + bottom reference strip (**NOT** all 6 individual lesson Big Questions) + `.school-brand-target` (`?school=` white-label customizer).
- **Pages 2–13 (6 Facing 2-Page Lesson Spreads):** Unboxed Left Page editorial opener pairing Block 1 prose + `Pause & Check` + enlarged hero photograph + single-row `Words to Spot`; Right Page pairing Blocks 2 & 3 with Layer 2 captioned visuals (`d3-geo` 2-colour Natural Earth maps / print-native comparison cards `>= 9.5pt`, `object-fit: contain` on portrait photos) and repeating the lesson's verbatim `enquiryQuestion` (`Answer Our Big Question: ...`) in a non-wrapping bottom bridge.
- **Pages 14–16 (Visual Summary, Illustrated Glossary & Back Cover):** Page 14 (`How Britain Changed` 4-era visual comparison + `6 Quick Partner Checks`); Page 15 (`Picture Word Bank`, 12 Dual-Coded artefact/place cards with syllable helpers); Page 16 (`Prehistoric Britain Timeline` numbered spine w/ spread pills + `Two Big Ideas to Talk About` + white-label imprint).
- **Automated 5-Gate QA:** Verifies `Lexend` loaded & zero Cinzel/italics/all-caps (Gate A), `12.5–13.0pt` prose & `>= 10pt` ref pages / `>= 9.5pt` native graphics (Gate B), `0px` overflow & `>= 6px` footer clearance (Gate C), `100%` loaded images, `0` SVG map text clips/overlaps & single-row `Words to Spot` (Gate D), and `pdf-parse === 16` (Gate E).

---

## 4. Word Budget & Automated Reprographics Quality Gates
- **Optimal Single-Page Budget:** `240`–`380` words (`< 220` words triggers underflow advisory; `> 420` words risks footer collision).
- **Automated Auto-Balancer:** Execute `scripts/engine/auto_balancer.cjs` / `scripts/auto_calibrate_engine.cjs` in headless Chromium before `scripts/audit_page_budget.cjs`.
- **Quality Gates:** `0px` overflow (`scrollHeight <= clientHeight + 2px`), `>= +10px` footer clearance, `>= 95%` vertical space utilization (`✅ OPTIMAL`), strict institutional neutrality (*"The History Revision Hub"*), and 100% dynamic loading from `units/<unit_id>/data.js`.

---

## 5. KS2 Digital App Edge, Primary Safeguarding & Child-Friendly UI Standard
All 12 `ks2_*` units in the interactive web application must enforce primary-calibrated cognitive load, stigma-free accessibility, and strict safeguarding (`src/utils/ks2_mode.js`):
1. **Primary Safeguarding Fence (`Ctrl+K` Search, Arcade & Mobile Shell):**
   - Whenever `isKs2ActiveContext()` is true and `isStaffModeActive()` is false, lock Global Keyword Search (`src/keyword_search.js`), Arcade course dropdowns (`src/arcade_zone.js`), and Mobile navigation (`src/mobile_app_shell.js`) strictly to Key Stage 2 so Year 3–6 pupils never encounter *The Shoah*, *Weimar & Nazi Germany*, *Conflict in the Middle East*, or GCSE Exam tabs (`Exam` / `1 Exam Q`).
2. **Bite-Sized Key Individual Trading Cards (`<= 35` Words):**
   - Inline `[🪪 Name]` clicks (`src/engine/narrative_annotator.js`) open a ~30-word **"Who Was This?"** mini card with `[🔊 Say Name]`, 1-sentence *Who They Were*, and 1 *⭐ Famous for* highlight.
   - Dedicated gallery (`src/key_individuals.js`) renders **"People Who Shaped the Story"** with 3-beat trading-card backs (`🌟 Who They Were`, `⚡ What They Did`, `🔎 Cool Clue to Spot`) + `[🔊 Read Card Aloud]` (zero 5-box GCSE dossiers).
3. **Click-Only Popups, Vocab Density Cap & `Calm Read` Toggle:**
   - Disable accidental mouse-hover popovers on `.vocab-word`, `[🪪 Name]` chips, and `.lesson-banner-tooltip` in KS2 so popups appear only on intentional click/tap.
   - Cap inline dotted vocabulary underlines to `<= 2` per narrative block on KS2, and include the 1-tap **`Calm Read`** button in the Lesson Launchpad (`body.hh-calm-reading-mode`).
4. **Detective Source Badges, Unit Hooks, Quizzes, Arcade, Story Timeline & 3-Ring Mind Maps:**
   - **Top Accessibility Bar:** Label controls **`Easy Read`** and **`Page Tint`** (never `SEN` / `Overlay`).
   - **Unit Overview Hook (`src/unit_synopses.js`):** Render upright `Inter` 2-sentence **"🧭 What We Will Discover"** cards + `[🔊 Listen]` + topic pills instead of 115-word italic synopses.
   - **Sources A–E (`src/engine/lesson_renderer.js`):** Translate badges to plain Detective English (*Can We Trust This Clue?*, *Comparing Two Clues*, *Why Was This Made?*, *What Can We Work Out?*, *Where this clue comes from:*) and collapse verbose museum/CC licence strings inside `🏛️ Museum credit`.
   - **Quizzes & Check My Answers (`src/quiz_zone.js`, `src/marking_bank.js`):** Use warm amber **`Practice Boost / Tricky Questions`** (zero red `"Urgent / Weaknesses"` badges), child-friendly flashcard stems, and **`KS2 Check My Answers`**.
   - **History Games Arcade (`src/arcade_zone.js`, `src/arcade/games/*.js`):** *Secret Word Detective* (vowels + first letter pre-revealed, 9 tries, free topic hint, `Say Word` button), *90s Clock Challenge* (90s timer, +5s streak bonus, zero `"❌ Freeze!"` penalty), *True or Trick?*, and *4×4 Topic Match*.
   - **Story Timeline & 3-Ring Mind Map (`src/universal_living_timeline.js`, `src/true_mindmap_engine.js`):** Unify KS2 timeline naming to **`Story Timeline`** (tucking quote + detective check into `<details>`), and default KS2 Mind Maps to a **3-Ring Simple View** with a 1-tap `🔍 Extra Clues` toggle for Rings 4–5.

---

## 6. Unified KS2 Primary Worksheet Engine (`ks2-primary-v2`)
All 12 `ks2_*` units (`77` single-lesson worksheets: `66` standard + `11` WW2 bespoke) MUST compile through the single shared engine **`scripts/components/ks2_worksheet_engine.cjs`**:
1. **Primary-Calibrated Readability & Ergonomics:** Uses **`Lexend`** (single-storey `a`, zero `Cinzel` all-caps, zero italic prompts), photocopier-safe crisp white headers with unit-colour left accent bars, dashed exercise-book cut-out borders, tickable `☐` Key Words and Word Banks, solid `#64748b` writing lines (`9.8mm`–`10.5mm` on standard units), inline vector SVGs (zero raw emoji), 3 ruled lines + inline starter on Task 2b, `★ Challenge` extension line, and `My Check:` bar.
2. **`ks2_ww2` Integration:** `scripts/render_ks2_ww2_worksheets.cjs` imports `getKs2Ww2PrimaryOverridesCss()` from the shared engine so all 11 WW2 worksheets inherit `Lexend` + crisp solid lines while preserving 100% of their bespoke Carbon SVGs, dual sources, and Page 3 suitcase crafts.
3. **One-Command Build & Drift Gate:** Always recompile via **`npm run build:ks2:worksheets`** (or `--worksheets-only` on individual suites) and verify `77/77 PASS` (HTML mirror parity between `public/units/` and `units/`, `0px` DOM overflow, `pdf-parse` exact page count, and `src/verified_pdf_manifest.js` sync) via **`npm run audit:ks2:worksheets`**.


