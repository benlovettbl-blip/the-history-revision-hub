---
name: ks1-primary-history-engine
description: Official publishing, Round-1 visual verification, provenance background-text auditing, zero-clip-art archival plate design, full-page child-desk inspection, pedagogical sequencing, and hard-fail safeguarding standard for Key Stage 1 (Years 1–2, Ages 5–7) units on HistoryStep.
---

# KS1 Primary History Engine (`ks1-infant-v1`)

> Mandatory standard for authoring, upgrading, or auditing **every Key Stage 1 (Years 1–2, ages 5–7)** unit on HistoryStep. Built so that **zero clip-art slop, zero mismatched museum plates, zero answer giveaways, and zero safeguarding leaks** slip past Round 1.

## The 5 Mandatory Round-1 Quality Gates

### Gate 1: Strict Provenance + Background-Text Audit (Before Saving Any Image)
1. **Metadata First:** Read the full Wikimedia Commons / museum archive API metadata (`date`, `country`, `description`, `categories`, `license`, `artist`) BEFORE downloading any image. Immediately reject:
   - Non-commercial licences (`CC BY-NC`, `CC BY-NC-SA`, `IWM non-commercial`, `SMG` restricted downloads).
   - Wrong era/country mismatches (e.g. 1911 Chinese Xinhai Revolution fire equipment used for 1666 London).
   - Modern plaques or museum signage boards claiming an incorrect subject.
2. **Eyes-First Background Inspection:** Open EVERY downloaded asset with `read_file` and actively scan the **background and edges** of the frame for hidden foreign characters, distracting modern exhibit boards, unrelated watermarks, or mismatched dates.
3. **Manifest Discipline:** Every entry in `scripts/<unit>_verified_assets.json` MUST record:
   - `commercial_use_permitted: true`
   - `verified_era` (honest true date of the photograph/engraving — e.g. `"1809 engraving looking back at 1666"`, NEVER falsely labelled `"1666"`!)
   - `verified_visual_notes` (literal physical content observed via `read_file`)
   - `width` and `height` (verified via `sharp` metadata)
4. **Honest Filenames:** Never leave misleading filenames (e.g. rename `fire_hooks_1666_engraving.jpg` → `anker_smith_1809_thames_escape.jpg` when the plate depicts Thames escape in 1809).
5. **Rights Register Sync:** Register every asset in `scripts/master_rights_database.json` and run `node scripts/generate_rights_register_pdf.cjs`.

### Gate 2: Zero Code-Clip-Art & Zero Micro-Diagram Thumbnails
1. **Ban Crude Vector Icons & Arial Boxes:** Never ship geometric MS-Paint-style PNG diagrams (triangle roofs, box houses, hamburger wind bars) or default `Arial` rounded-box strips.
2. **Editorial Archival Organisers:** Any bespoke visual organiser (e.g. a 3-cause visual plate) MUST be rendered via Puppeteer using **self-hosted `Lexend`** typography and **real cropped commercial-cleared archival plates/photos** on a warm `#FDF8EE` mat. Never use `>` sequence arrows when causes work simultaneously.
3. **Aspect-Ratio & Legibility Rule:**
   - Never drop text-heavy diagrams or wide panoramas (`ratio > 3.2:1` or `< 0.35:1`) into Word Bank cards, Knowledge Organiser boxes, Timeline thumbnails, or Table Card sequencing games.
   - Create clean zoomed detail crops (e.g. `hollar_old_st_pauls_detail.jpg`) when a museum panorama is too wide to read from the carpet or circle with a Year 2 pencil.
   - Every Word Bank image must **literally depict the word** (e.g. `brick` shows actual red clay bricks — never a grey stone facade plaque; `spread` shows flames spreading — never a miniature diagram; `firebreak` shows historic fire hooks/gap evidence — never a 4-day strip).

### Gate 3: 100% Page-by-Page Visual Inspection Gate (Every Pack, Not 4 Samples)
1. **Never rely on DOM `0px overflow` + 4 sample screenshots.** On Round 1, generate PNG proofs / crisp contact sheets covering **100% of pages** across:
   - `floorbook_topic_pack.pdf` (ALL 8 pages)
   - `table_cards.pdf` (ALL 4 pages)
   - `ko_and_working_wall.pdf` (ALL 6 pages)
   - `teacher_quick_card.pdf` (ALL 2 pages)
   - `carpet_slides.pdf` (cover + full lesson contact sheet)
   - `storybook.pdf` (cover, timeline, chapter spreads, word bank)
2. **Inspect EVERY proof via `read_file` against the Child-Desk & Giveaway Checklist:**
   - **Physical Fit:** Cut-out cards MUST be strictly smaller (width & height) than their target glue boxes!
   - **Zero Answer Giveaways:** Never print an answer diagram on the same sheet as the question asking pupils to pick those answers; never show a 4-day summary strip on one card of a 4-day sequencing game.
   - **Instruction-Widget Match:** *"Draw 1 picture"* = genuine empty drawing frame (not a photo occupying the box); *"Draw a line to match"* = real 2-column picture-to-word targets with dot anchors (not bare checkboxes).
   - **Balanced Pages:** No awkward empty quarters on Storybook spreads; no clipped text/images; single-storey `Lexend` / `Century Gothic` typography throughout.
   - **Full Warm Colour Everywhere (Zero Forced Grayscale):** NEVER force `filter: grayscale(100%)` onto KS1 photographs or ship stark monochrome-only Floorbook / Glue-In packs. Every KS1 print pack uses natural full-colour heritage photographs and warm cohesive accents (`#FDF8EE`, `#c2410c` terracotta, `#fffbeb`/`#d97706` amber, `#f0fdfa`/`#0f766e` teal) with crisp borders and dark writing lines so sheets shine in colour AND still copy cleanly if printed mono.
   - **Legibility Minimums (Year 2 Eyes):** Never shrink photographs to postage-stamp thumbnails when page space allows larger images (aim for `>= 24mm` height on KO Star Words, `>= 26mm` on glue-in sorting/matching chips, `>= 32mm` on 2×2 sequencing cards, `>= 36mm` on Storybook Word Bank cards, and **full-width showcase slides** for multi-panel editorial plates like `great_fire_three_causes_plate.png`).

### Gate 4: Pedagogical Sequencing, Myth-Check & Full Deck Parity
1. **Zero Modulo Prompts or Lazy Auto-Fills:**
   - Every narrative beat (`narrative_blocks[i]`) carries its own bespoke, lesson-local `talk_prompt` that ONLY references content taught in that beat or earlier (zero forward spoilers, zero duplicates within a lesson).
   - Every `workbook_stages[].question` and `causal_domino_spine.stages[].question` is a genuine Year 2 question (zero `title + "?"` or `!?`).
   - Every lesson has its own unique, lesson-matched `teacher_notes.objectives[0].primer` (never copy-pasted from another lesson).
   - `quiz[].correct` indices MUST vary across `0..options.length-1` (never 100% `0`).
2. **Pre-Prose Myth Check:** Fact-check core claims before generating Edge Neural audio (e.g. 1212 City of London thatch ban → tarred/wooden roofs & haylofts, brass vs wooden squirts, honest dating of later engravings).
3. **100% Web-to-PPTX Parity:**
   - Offline `carpet_slides.pdf` and editable `.pptx` MUST export **ALL slides** matching live Carpet Story Mode (`1 cover + lessons.length × 8 = 49` slides for a 6-lesson unit).
   - `.pptx` uses single-storey **`Century Gothic`** (never double-storey `Arial`).
   - Zero marketing copy inside pupil-facing slide bars (no `"Zero Student Logins"` inside `Talk Together:`).
4. **Star-Word Highlighting:** Live Carpet Story Mode highlights `**Star Words**` in warm-amber bold spans (never strips `**` away to flat plain text).

### Gate 5: Hard-Fail Safeguarding Fence
1. On `/?portal=ks1&locked=true`, ALL KS2/KS3/GCSE grids, utility/resume/pinned strips, Spotlight cards, and search results are completely suppressed — both on **initial load** AND **after navigating into a lesson and back**.
2. `node scripts/verify_ks1_pilot_preview.cjs` MUST hard-fail (`process.exit(1)`) on ANY occurrence of `Shoah`, `Weimar`, `Blitz`, `Operation Pied Piper`, `#block-ks2`, `#block-ks3`, `#block-gcse`, or any console/page error.

## Mandatory Automated Round-1 Verification Command Order
```powershell
node scripts/audit_ks1_unit.cjs <unit_id> --strict
node scripts/audit_readability.cjs <unit_id> --strict --language-strict
node scripts/verify_images.cjs --unit=<unit_id>
npm run audit:provenance
npm run audit:security
node scripts/verify_sanitization.cjs
npm run build
node scripts/verify_ks1_pilot_preview.cjs
```
Plus visual `read_file` inspection of every rendered contact sheet & proof PNG before syncing R2 (`npm run sync:audio:r2` and `npm run sync:pdfs:r2`).
