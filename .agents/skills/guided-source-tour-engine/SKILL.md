---
name: Guided Source Tour Engine
description: Official publishing, selection, Eyes-First visual verification, 50/50 British Male/Female Studio Historian narration, and Evergreen Audio standard for rolling out Guided Documentary Audio Tours across Lesson Banners, Cameo Portraits, and Flagship In-Lesson Visual Sources on The History Revision Hub.
---

# Guided Source Tour Engine (`SKILL.md`)

Use this skill whenever authoring, updating, or rolling out **Guided Documentary Audio Tours** across any KS2, KS3, or GCSE unit on **The History Revision Hub**.

---

## 1. The 3-Slot Architecture Per Lesson

Every standard lesson supports **3 Guided Audio Tour slots** stored in a lazy-loaded per-unit JSON sidecar (`public/data/source_tours/<unit_id>.json`) and registered in `UNITS_WITH_SOURCE_TOURS` inside `src/engine/source_tour_engine.js`:

1. **Main Hero Banner (`mode: "banner_intro"`, Pill: `Enter the Scene` or `Archival Context`):**
   - **Role:** Spoiler-free cold open *before* reading — pulls the class into the physical setting, atmosphere, and driving enquiry tension.
2. **Top-Right Cameo Portrait (`mode: "cameo_intro"`, Pill: `Audio Tour` on desktop cameo + `Portrait Clue` pill on mobile `< 768px`):**
   - **Role:** Portrait detective clue *before* reading — zooms into symbols of power, medium/craft, or a surprising biographical twist.
3. **One Flagship In-Lesson Visual Source (`mode: "source_tour"`, Pill: `Audio Tour` on drawer summary + image):**
   - **Role:** Forensic material-culture deep dive *during* reading — scaffolds visual primary evidence for pupils and non-specialist teachers.
   - *(Note: OCR Ancient History `J198` lessons have no photo banner/cameo, so each OCR lesson receives 1 Flagship Prescribed Archaeological/Visual Source Tour surfaced both in the Classical Hero Header and inline inside the source station.)*

---

## 2. Mandatory 4-Rule Selection Criteria for the In-Lesson Source

Scan each lesson's `Sources A–E` (falling back to a Layer 2 visual plate only if all 5 Layer 3 sources are written text extracts) in this strict priority order:

1. **Visual Material Culture Only:** Skip text-only written extracts and plain single-headshot portraits where panning adds nothing.
2. **Zero Overlap with Banner / Cameo:** Never pick an in-lesson source whose core twist or subject was already covered in that lesson's Banner or Cameo tour.
3. **3+ Zoomable Details ("Non-Specialist Teacher Rescue"):** Choose the visual source where a busy or non-specialist teacher would otherwise miss hidden inscriptions, allegorical symbols, physical craft, or background clues.
4. **Curriculum Turning-Point / Exam Weight:** Between two strong visuals, pick the most iconic historical object or prescribed exam source in that enquiry.

---

## 3. Mandatory Authoring & Audio Quality Rules

1. **Step 0 Eyes-First Pre-Flight (`read_file`):**
   - You **MUST** visually inspect EVERY target banner, cameo, and source image with `read_file` *before* writing scripts or `[originX, originY, scale]` coordinates.
   - Verify literal depicted details (e.g. printed facsimile vs painted manuscript, exact Latin inscriptions, left/centre/right positions) so every camera glide lands dead-on the visual feature described.
2. **Hard Duration Ceiling (`20–38 seconds`, ~55–90 words, 3–4 beats):**
   - Follow **Look (Beat 1) → Material-Culture Curator's Surprise (Beat 2) → Open Hook / Takeaway (Beat 3)**.
   - Rotate material-culture lenses naturally across lessons: *Craft & Scale* (how it was made), *Survival Story* (how it survived), *Hidden Framing/Propaganda* (who paid for it and why), and *Physical Traces of Use*.
   - Age-calibrate strictly: **KS2** (`15–25s`, `<= 22w` sentences, warm Detective tone), **KS3** (`25–38s`, `<= 25w` sentences), **GCSE** (`25–40s`, `<= 30w` sentences, exam-sharp).
3. **100% Evergreen Audio Law:**
   - **NEVER** speak current museum locations or temporary loans (*"hanging today in Bayeux"*, *"currently in the British Museum"*) in MP3 scripts. Speak only permanent historical facts (where made, discovered, or originally kept). Put holding museums/archives in the editable JSON `credit` string only.
4. **50/50 British Male & Female Historian Rotation (`en-GB`):**
   - Alternate `male_historian` (*HRH British Male Historian*) and `female_historian` (*HRH British Female Historian*) from `scripts/studio_voice_registry.mjs` in a checkerboard pattern so every lesson features both male and female classic British broadcast voices.
5. **Solemn Atrocity & Safeguarding Rule:**
   - On `the_shoah` and atrocity/slavery sources, set `"tone": "solemn"` and `"ctaLabel": "Archival Context"` — never use `"Enter the Scene"` or upbeat *"surprise!"* voice prompts; instruct TTS to use quiet, dignified memorial pacing.

---

## 4. Verification Checklist Per Batch (Recommended: 2 Units per Batch on `Gemini 4 Carbon (Medium)`)

1. Inspect all target images via `read_file`.
2. Synthesize MP3s (`128k` mono via `gemini-3.8-flash-tts`) to `public/audio/source_tours/` and write `public/data/source_tours/<unit_id>.json`.
3. Add `<unit_id>` to `UNITS_WITH_SOURCE_TOURS` in `src/engine/source_tour_engine.js`.
4. If any new visual asset was added, register it in `scripts/master_rights_database.json` and run `node scripts/generate_rights_register_pdf.cjs`.
5. Run `npm run build` + `node scripts/verify_sanitization.cjs` and verify 0 console errors.
