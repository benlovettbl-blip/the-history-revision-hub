---
name: Student Textbook Engine
description: Canonical "True Book" Oxford/Hodder unboxed editorial colour GCSE Student Textbook standard (80-page reference architecture), reusable engine + ~15% per-unit config schema, trade-publisher cover layout, three-layer colour grammar, uniform Q1–Q5 & Source Q1/Q2 labeling, zero-write-in-lines law, plain-GCSE model parity, and 15 hard automated Chromium QA gates. Activate whenever authoring, upgrading, or rolling out any HistoryStep Colour Student Textbook.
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
1. **Front Cover (`p. 1`) — Zero Full Sentences, Strong Digital Hub Callout:**
   - Top Masthead: `HISTORYSTEP` (left) + `For <Board> GCSE (9–1)` pill (right).
   - Commanding Title Block: Series eyebrow (`GCSE History · <Paper Type> · <Code>`), large `Cinzel 48px` title, bold gold `Cinzel 34px` years, and a short `72px` gold accent rule — **NO marketing paragraph, NO bullet tagline bar, NO museum caption on Page 1** (artwork credit sits on Imprint `p. 2`, Provenance `p. 78`, and Back Cover `p. 80`).
   - Hero Artwork: Edge-to-edge inside a clean `2px` gold frame at exact **natural aspect ratio (`width: 100%; height: auto;`)** — **zero dark pillarbox bars**.
   - Bottom Value Strip (Oxford/CGP pattern): Accent footer with `STUDENT TEXTBOOK · WITH COMPLETE ANSWERS` + `Includes Free Studio Audio, Quizzes & Extra Sources Online` (left) and bold gold **`HISTORYSTEP.CO.UK`** badge (right).
2. **Mirrored Book Margins & Asymmetric 2-Column Reading Grid:**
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

## 6. 100% Commercial Clearance & 15 Hard Automated QA Gates
- **Strict Commercial Rights:** Public Domain, CC0 1.0, US Gov PD, or HistoryStep Hub IP only — **zero `CC BY-SA`, `NC`, `ND`, or AI images**. Centralize legal notices on Imprint (`p. 2`), Provenance Register (`p. 78`, including all engraved Real-DEM Atlas plates), and Back Cover (`p. 80`) — zero inline `Public Domain`/`CC0` tags on chapter pages.
- **Per-Page Dynamic Density Balancer:** Measures every page independently in headless Chromium across density tiers (`d-lush`, `d-airy`, `d-roomy`, `d-soft`, `d-mid`, `d-plush`, `d-norm`, `d-tight`, `d-compact`, `d-micro`) without ever dropping below typography floors.
- **All 15 Automated Gates MUST Pass Before Emitting Final PDF:**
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
- **Post-Render Visual Verification:** Always inspect rendered PNGs (`p01`, `p02`, sample landscape & portrait chapters, Exam Workshops, Synoptic Matrix, Answer Key, Provenance, Digital Hub, Back Cover) via `read_file`, run `npm run audit:textbook-pure` + `node scripts/verify_sanitization.cjs`, and export a copy to `G:\My Drive\HistoryStep Exports\`.
