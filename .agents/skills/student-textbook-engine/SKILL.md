---
name: Student Textbook Engine
description: Canonical "True Book" Oxford/Hodder unboxed editorial colour GCSE Student Textbook standard (80-page reference architecture), reusable engine + ~15% per-unit config schema, Amazon-thumbnail 3-pillar USP cover, verified query-string multi-QR ecosystem, three-layer colour grammar, uniform Q1–Q5 & Source Q1/Q2 labeling, zero-write-in-lines law, plain-GCSE model parity, `--kdp-dir` split export (80p No-Bleed interior + full-bleed wrap cover), and 16 hard automated Chromium QA gates. Activate whenever authoring, upgrading, or rolling out any HistoryStep Colour Student Textbook.
---

# HistoryStep "True Book" Colour Student Textbook Engine

> **Never touch existing Pure-Narrative Classroom Textbooks (`*_textbook.pdf`, `*_textbook_a4_master.pdf`, etc.).** Those are governed separately by `gcse-classroom-textbook-engine/SKILL.md` (`audit:textbook-pure`). Always pass `--skip-pdfs` when running `sync_unit.cjs` alongside Student Textbook edits.

---

## 1. Reusable Series Architecture (~85% Engine / ~15% Unit Config)
- **Series Engine (Reusable):** `scripts/generate_student_textbook.mjs`
- **Per-Unit Editorial Config (~15% layer):** `scripts/lib/textbook_config_<unit_id>.mjs` (reference implementation: `scripts/lib/textbook_config_eee.mjs`).
- **Registering a New Unit:**
  1. Create `scripts/lib/textbook_config_<unit_id>.mjs` exporting:
     - `unitId`, `editionId`, `title`, `years`, `boardLabel`, `specCode`, `specFile`.
     - Unit palette tokens: `accent` (e.g. `#6E1D2F` Tudor Burgundy for Elizabeth, Slate/Teal for Cold War, Ochre for Middle East), `accentWash` (~12% tint for visible `Q1–Q5` panels), `navy`, `gold`, `green`, `greenWash`, `roseWash`, `ivory`, `parchment`.
     - `curatedFigures`: 1 hand-picked teaching plate per chapter (2 where a chapter omits Source B; strictly zero "wallpaper portraits" and zero duplication of any `Source A` image).
     - `workshopRotation`: balanced rotation matching that paper's official exam questions (e.g., Edexcel Paper 2B: `4×q1 (2+2m)`, `4×q2 (12m)`, `4×q3 (16m)`; adapt cleanly for Paper 1 `4m/8m How useful/12m/16m` and Paper 3 `Source/Interpretations 3a–3d`).
     - Per-chapter editorial metadata (`chapters[1..N]`): `yearTag`, `runningRight`, `whyItMatters` (2-sentence insight for cover/non-specialist teachers & independent readers), `inFigures` (4 verified numeric facts from `narrative_blocks`), `sequence` (4 strictly chronological dated beats), and `workshop` (Hodder-style right-margin examiner notes + 3-step Exercise-Book Checklist).
  2. Register the config in `UNIT_CONFIGS` inside `scripts/generate_student_textbook.mjs`.
  3. **100% SSOT Data Sync:** Pull all narrative stages, `Q1–Q5`, Key Terms, `Source A`/`B`, Visual Concept Breakdowns, Fast Recall, Answer Key (`public/data/stage_answers/<unit>.json`), Glossary (`data/glossary/<unit>.json`), and Exam Workshop models directly from `data/<unit>.json`.

---

## 2. Trade-Publisher Cover & Unboxed Asymmetric Book Grid
1. **Front Cover (`p. 1`) — Zero Full Sentences, High-Impact Amazon-Thumbnail USP:**
   - Top Masthead: `HISTORYSTEP` (left) + `For <Board> GCSE (9–1) · 2025/26+ Exams` pill (right).
   - Commanding Title Block: Nominative eyebrow (`Independent GCSE History Textbook · Paper 2B (<Code>)`, TMA 1994 s.11(2)(c)), large `Cinzel 48px` title, and bold gold `Cinzel 34px` years — **NO marketing paragraph, NO bullet tagline bar, NO museum caption on Page 1**, and **NO stickers overlaid onto the painting**.
   - **3-Pillar USP Strip** (between years and hero plate, legible even at 1.5" mobile Amazon thumbnail scale): `FREE STUDIO AUDIO` · `QUIZZES & EXTRA SOURCES` · `FULL ANSWERS INCLUDED`.
   - Hero Artwork: Edge-to-edge inside a clean `2px` gold frame at exact **natural aspect ratio (`width: 100%; height: auto;`)** — **zero dark pillarbox bars**.
   - Bottom Value Strip: Accent footer with `STUDENT TEXTBOOK · WITH COMPLETE ANSWERS` + chapter/atlas/workshop count (left) and bold cream-gold **`HISTORYSTEP.CO.UK`** badge (right).
2. **4-Zone "Look Inside" Back Cover (`p. 80` & KDP Wrap Left Panel — Option A Conversion Standard):**
   - **Zone 1:** Benefit hook headline (*"Clear stories. Sharp exam craft. Complete answers included."*) + 2-line plain-English summary + 3 single-line Key Topic pills (no repeated cover title).
   - **Zone 2:** 3 dynamically captured miniature full-colour interior page snapshots (`p.14` chapter, `p.27` colour atlas, `p.17` annotated workshop) resized via `sharp` to crisp `640px` JPEG data URIs.
   - **Zone 3:** 3 stacked bold plain-English benefit rows (zero publisher jargon like *"unboxed grid"* or *"PD/CC0/Hub IP"*) + slim 1-line series/schools cross-sell bar.
   - **Zone 4:** Left `Scan to Hear Free Chapter Audio` QR card + compact independent Edexcel / PD disclaimer; Right pure empty `#FFFFFF` `56 × 34 mm` KDP barcode reserve (no catalogue stamp clutter above barcode).
3. **Mirrored Book Margins & Asymmetric 2-Column Reading Grid:**
   - A4 Portrait (`794×1123px`), `@page { margin: 0 }`.
   - Mirrored binding gutters: Verso (`30px 54px 24px 42px`), Recto (`30px 42px 24px 54px`) → `698px` content width.
   - Asymmetric book grid: **`446px` main reading column + `26px` gutter + `226px` outer margin column**.
   - **Zero Box-itis:** Never wrap every stage, figure, or note inside 4-sided grey HTML card borders. Use hairline rules, top/left accent bars, and whisper-soft borderless washes directly on crisp white paper.

---

## 3. Three-Layer Colour Grammar & Uniform Question Labeling
1. **Three-Layer Visual Grammar (Instant Eye-Scan):**
   - **Crisp white paper (`Lora` serif `>= 13.3px`):** Narrative reading (Stage 1 opens with an accent `Cinzel` drop cap).
   - **Visible tinted task panels (`#F3E3E7` ~12% accent wash, `4px` accent left bar, subtle bottom rule, solid accent badge with crisp white text):** Student questions **`Q1`–`Q5`** directly beneath each narrative stage and **`Source Q1` / `Source Q2`** inside primary source bands. Never use `Stage X Check:` or `Check X:`.
   - **Warm parchment / ivory (`#FBF8F2` / `#F8F5EE`) or cool slate wash (`#F3F6FA` for non-verbatim summaries):** Key Terms (`3×2` borderless bottom band on Page 1) and Primary Sources.
2. **No Printed Hints Under `Q1–Q5`:** Leave interactive hints strictly behind the Chapter QR code on the website so open-book questions don't become giveaways; concise model answers live in the Back-of-Book Answer Key.
3. **Zero Blank Write-In Lines (Reusable Classroom Textbook Law):**
   - Pupils NEVER write in reusable textbooks. Ban `.ew-line`, `.plan-line`, and `"in pencil"` across the entire 80-page book.
   - Every Exam Workshop closes with a non-consumable **`3-Step Exercise Book Checklist`** (`Your Turn · Exercise Book Practice`).

---

## 4. 4-Page Chapter Blueprint & Natural-Ratio Visual Discipline
Every chapter spans **4 facing pages** (exact 80-page edition = `7p` Front Matter + `3×2p` KT Divider/Atlas Spreads + `12×4p` Chapters + `19p` Back Matter):
- **Page 1 (Verso — Opener, Stages 1–2 & Key Terms):** Unboxed chapter opener with QR margin (`Chapter audio & Sources B/C–E`), Stages 1–2 (`Q1`, `Q2`), outer margin holding either **Portrait Figure 1 (`ratio < 1.15`) + `Why It Matters`** OR **`Sequence` + `Why It Matters`** (for landscape-figure chapters), plus borderless `3×2` Key Terms band at bottom.
- **Page 2 (Recto — Stage 3, `Source A` & Visual Concept Breakdown):** Stage 3 (`Q3`) beside **`Ch N in Figures`** margin, followed by full-width parchment **`Source A`** (`Source Q1` — authentic 16th-century/primary `verbatim` extracts in *italic serif* with quotes; `summary` records in upright sans-serif with `Summary of Primary Record` kicker and zero quotation marks), plus one unboxed editorial **Visual Concept Breakdown** supporting all 7 layouts (`clash`, `matrix`, `domino`, `continuity`, `ripple`, `scale`, `pyramid`).
- **Page 3 (Verso — Stages 4–5 & Landscape Showcase / `Source B`):** Stages 4–5 (`Q4`, `Q5`) beside `Sequence` + `Digital Archive` (portrait-opener chapters) OR `Digital Archive` + `Chapter Takeaway` (landscape chapters), anchored at bottom by either the unboxed centered **Landscape Figure showcase (`ratio >= 1.15`)** OR **`Source B` (`Source Q2`)** on portrait-opener chapters.
- **Page 4 (Recto — Hodder-Style Margin-Annotated Exam Workshop):** Unboxed `EXAM WORKSHOP` header, 4-question `Fast Recall` (`1.`–`4.`), `Target Question` + stimulus, asymmetric `446px + 226px` annotated rows (`Developing Answer` + `Why It Caps`; `Grade 8–9 Model Extract` showing first 2 paragraphs + `Aspect 1` & `Aspect 2` examiner margin notes; `Q1` workshops include a `0 / 1 / 2 Marks` rubric strip), `Examiner Note` (`0 SPaG` where applicable), and `Your Turn` with a 3-step Exercise-Book Checklist.
- **Natural Image Aspect Ratios Only:** Every chapter image renders with `height: auto` (`|natRatio - renRatio| <= 0.04`, zero pillarbox bars).

---

## 5. Hard Typography Print Floors & Plain-GCSE Model Parity
- **Minimum Print Floors (Zero `7pt` Micro-Text):**
  - Body prose (`.prose-p`): `>= 13.3px` (`10.0pt`)
  - Enquiry heading (`.ch-enquiry`): `>= 15.0px` (`11.25pt`)
  - Question panels (`.stage-check`, `.src-q`): `>= 11.8px` (`~8.9pt`)
  - **All figure captions, `Why It Matters`, margin stats/timelines, source captions, and right-hand examiner notes:** **`>= 11.2px` (`~8.5–9pt`)**
  - Key Terms definitions (`.kt-entry dd`): `>= 10.8px` (`~8.1pt`)
- **Plain-GCSE Student-Writable Models (`$0.00` TTS):** Before compiling any new unit, audit `data/<unit>.json` `exam_practice.questions[*].model_tiers` and `concept_widget` to strip off-spec university jargon (e.g. `Calvinist`, `clerical`, `culverins`, `Regnans in Excelsis`, `geopolitical`, `ideological`, `dynastic`, `sovereignty`), pass `audit_model_calibration.cjs <unit> --strict` (zero parentheses inside essay models!), and sync the website via `sync_unit.cjs <unit> --skip-pdfs` + `build_database.cjs` without editing voiced `narrative_blocks[*].text`.

---

## 6. Verified Query-String Multi-QR Ecosystem & `--kdp-dir` Split Export
1. **Zero Hash URLs (`#unit=` Banned):** `src/main.js` parses `window.location.search`, NOT `window.location.hash`. Every QR code across the book MUST use verified query-string deep links (enforced by **Gate 16** — `32` QRs per 80p edition, `0` hash/invalid URLs):
   - **Imprint (`p. 2`) & Digital Hub (`p. 79`):** `https://historystep.co.uk/?unit=<unit>`
   - **3 Key Topic Dividers (`pp. 8, 26, 44`):** `https://historystep.co.uk/?unit=<unit>&view=cinema` (paired with a 1-line `Spec Coverage:` strip from `specData.sections`)
   - **12 Chapter Page 1 Openers (`pp. 10, 14, ...`):** `https://historystep.co.uk/?unit=<unit>&lesson=<lesson.id>`
   - **12 Chapter Page 4 Exam Workshops (`pp. 13, 17, ...`):** `https://historystep.co.uk/?unit=<unit>&lesson=<lesson.id>&eq=<targetEqNum>` (compact inline `44px` QR beside `Examiner Note`)
   - **Synoptic Matrix (`p. 70`):** `https://historystep.co.uk/?view=mindmap&unit=<unit>`
   - **Synoptic Exam Bank (`p. 71`):** `https://historystep.co.uk/?view=mock-exams&unit=<unit>`
   - **Whole-Department Strip (`p. 79`):** `https://historystep.co.uk/schools`
2. **Digital Hub (`p. 79`) Live-Feature Honesty:** Showcase ONLY live interactive features verified present in `public/data/` for that unit (e.g. for `eee`: Studio Audio, 60s Cinema Quick Stories, Guided Source Tours, 5-Ring Mind Maps, Retrieval Arcade, Grade 8–9 Essays & Mocks — never advertise `Step Into` or `Escape Rooms` unless `<unit>.json` exists) + Ecosystem cross-sell (`1-Min Blurt Revision Book`, `Pupil Workbooks`, `/schools`).
3. **Amazon KDP Split Export (`--kdp-dir=<dir> --trim=letter|a4`):**
   - **Dual-Trim Standard (`--trim=letter` for Amazon KDP, `--trim=a4` default for UK school print):** Amazon KDP UK forces **Premium Color (`£5.63` @ 80p)** on A4 (`8.27 × 11.69 in`), whereas **`8.5 × 11 in` (`215.9 × 279.4 mm`, `816 × 1056 px`, `612 × 792 pt`)** unlocks **Standard Color (`£3.01` @ 80p → `£4.18` net @ `£11.99`)**. Letter mode applies native `IS_LETTER` asymmetric CSS (`470 + 24 + 228 = 722px` content width) with zero scaling and zero distortion (`width: fit-content; max-height: ...;`).
   - **No-Bleed 80-Page Interior PDF:** Replace `p. 1` (Front Cover) with a clean No-Bleed **Title Page (Recto)** and `p. 80` (Back Cover) with a clean No-Bleed **Quick Reference & Colophon (Verso)**, keeping `pp. 2–79` verbatim so **every double-page spread stays on facing L–R pages** (`pdf-parse === 80`, write PDF buffers directly before `pdf-parse` to avoid Drive stream races).
   - **Full-Bleed Wraparound Cover PDF:** KDP Standard Color white-paper thickness `0.002252 in/page` (`80p → 0.18016 in / 4.576 mm` spine; **`17.4302 × 11.25 in` / `1254.97 × 810.00 pt`** on `8.5 × 11 in`, `16.9702 × 11.94 in` on A4, with `0.125 in / 3.175 mm` bleed), **unlettered thin spine** for `<= 90p` (0% drift rejection risk), pure empty `#FFFFFF` `56 × 34 mm` barcode reserve (`>= 6.35 mm` from bottom trim & spine fold), `>= 6.35 mm` bottom trim clearance on all footer/disclaimer copy, and `KDP_UPLOAD_SHEET_<UNIT>.md`.

---

## 7. 100% Commercial Clearance & 16 Hard Automated QA Gates
- **Strict Commercial Rights:** Public Domain, CC0 1.0, US Gov PD, or HistoryStep Hub IP only — **zero `CC BY-SA`, `NC`, `ND`, or AI images**. Centralize legal notices on Imprint (`p. 2`), Provenance Register (`p. 78`, including all engraved Real-DEM Atlas plates), and Back Cover (`p. 80`) — zero inline `Public Domain`/`CC0` tags on chapter pages.
- **Per-Page Dynamic Density Balancer:** Measures every page independently in headless Chromium across density tiers (`d-lush`, `d-airy`, `d-roomy`, `d-soft`, `d-mid`, `d-plush`, `d-norm`, `d-tight`, `d-compact`, `d-micro`) without ever dropping below typography floors.
- **All 16 Automated Gates MUST Pass Before Emitting Final PDF:**
  1. Copyright Gate (all assets cleared)
  2. Exact Page Count Gate (`80` HTML pages + `pdf-parse` verification)
  3. Zero Overflow Gate (`0px` overflow across all pages)
  4. Hard Bottom-Gap Gate (`<= 120px` chapters / `<= 140px` glossary end)
  5. Alphabetical Source Order Gate (`A → B` strict reading order)
  6. Body / Enquiry / Question Font Floor Gate
  7. Zero KDP Mock Stem Overlap Gate
  8. Zero `"Archival Context Plate"` Legacy Tag Gate
  9. Zero Redundant `"Source X Question:"` Stutter Gate
  10. Zero Inline `Public Domain` / `CC0` Tag Gate (outside pp. 2, 78, 80)
  11. Zero Blank Write-In Lines & Zero `"in pencil"` Gate
  12. Zero Image Distortion / Pillarbox Gate (`|nat - ren| <= 0.04`)
  13. Margin / Caption Font Floor Gate (`>= 11.2px`, Key Terms `>= 10.8px`)
  14. Uniform `Q1–Q5` Labeling Gate (zero `Stage X Check:` / `Check X:`)
  15. Plain-GCSE Non-Voiced Jargon Gate
  16. Verified Live QR Deep-Link Gate (`32` QRs, `0` `#` hash or non-`https://historystep.co.uk/` URLs)
- **Post-Render Visual Verification:** Always inspect rendered PNGs (`p01`, `p02`, sample landscape & portrait chapters, Exam Workshops, Synoptic Matrix, Answer Key, Provenance, Digital Hub, Back Cover) via `read_file`, run `npm run audit:textbook-pure` + `node scripts/verify_sanitization.cjs`, and export a copy to `G:\My Drive\HistoryStep Exports\`.
