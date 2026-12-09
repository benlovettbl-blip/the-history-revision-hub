---
name: Guided Source Tour Engine
description: Official publishing, selection, Eyes-First visual verification, 50/50 British Male/Female Studio Historian narration, and Evergreen Audio standard for rolling out Guided Documentary Audio Tours across Lesson Banners, Cameos, Layer 2 Visual Plates, and In-Lesson Sources on The History Revision Hub.
---

# Guided Source Tour Engine (`SKILL.md`)

Use this skill whenever authoring, updating, or rolling out **Guided Documentary Audio Tours** across any KS2, KS3, or GCSE unit on **The History Revision Hub**.

---

## 1. Core Creative Principles (Template-Free — Object & Enquiry Lead)

Never force scripts into a rigid formula or fixed lens checklist. Let the literal image and today's enquiry question dictate the angle, governed by **two distinct pedagogical jobs**:

1. **Opening Visual Clues (`Banner` & `Cameo` — *Before* Reading) → *Open a Door, Never Close It***
   - **Job:** Spark curiosity, fire the imagination, and leave an itch in the pupil's mind that **only reading the lesson can scratch**.
   - **Rule:** Never summarize the lesson, never give away the ending, and never waste beats on decorative fluff (*gold frames, coat lapels, dark backgrounds*). Drop pupils straight into a puzzle, human contradiction, personal stake, or physical mystery — and stop right at the tension.
   - **Anchor in the Image & Salvage First:** Always keep concrete visual and provenance clues pupils can literally spot as the camera zooms in (*readable ink inscriptions, objects held in a hand, telling dates, or when/why the work was created*). Whenever rewriting an existing tour, read the original script first and **salvage every genuine visual or provenance nugget** before cutting filler and sharpening the open hook.
   - **Cameo Balance (People + Physical Objects):** Aim for a natural mix of **individuals** (where the enquiry hinges on a person's gamble or agency) and **evocative physical objects / History from Below voices** (where an artefact or ordinary person hooks the room far harder than another elite portrait). Never rob Layer 2 or Layer 3 to fill a cameo — every cameo must be a distinct, commercially cleared asset.
2. **In-Lesson Sources (`Sources A–E` & Standout Layer 2 Plates — *During* Reading) → *Deepen the Thinking***
   - **Job:** Reveal one extra layer hidden in *that* specific source that sharpens today's enquiry question and rescues busy or non-specialist teachers.
   - **Earn Your 30 Seconds:** Never read the printed caption aloud or repeat the narrative paragraph.
   - **Zero-Repeat Rule Within a Lesson:** If a lesson has multiple toured visuals, no two tours in the same lesson may share the same opening move, rhythm, or analytical angle.
   - **Two-Track Media Rule (Visual, Maps & Written):**
     - **Rich Visual Sources & Standout Layer 2 Plates:** Use pan-and-zoom `Audio Tour` (skip plain headshots, modern diagrams, or generic landscapes where panning adds nothing; keep Layer 2 triggers sleek and subtle so reading stays calm and SEND-friendly).
     - **Strategic Historical Maps & `d3-geo` Era Atlases:** Treat maps where **geography IS the historical explanation** (borders, chokepoints, migration routes, street-level crime/ambushes, siege lines) as first-class candidates for 25–35s BBC-style **Guided Map Briefings** panning cleanly from Point A → Point B → Point C (skip basic locator maps).
     - **Written Letters, Diaries & Speeches:** Do **not** force pan-and-zoom onto plain text. Pair with **Living Voice (`studio_audio`)** reading aloud + an optional **15–20s Historian's Margin Note** explaining provenance, motive, and which single line unlocks the enquiry.
3. **Teacher as Conductor (Strict Click-on-Demand & "Pause & Predict"):**
   - Guided Audio Tours MUST remain strictly **click-to-open** — never auto-chained into the top-right lesson narrative reader. Our Global Audio Collision Guard automatically pauses any other page audio whenever a tour plays.
   - **Planned Engine Enhancement (`Pause & Predict` Toggle):** Include a lightweight `Pause between beats` toggle in the tour modal so teachers projecting on a whiteboard can auto-pause after Beat 1 and Beat 2 for 20-second class questioning before tapping `Space` for the next zoom reveal.
   - **Planned Two-Voice Contrast (`perspective_pair` Sources):** On paired competing-perspective sources (e.g. `cme_new`), support a single two-voice tour where the British Male Historian unpacks Perspective A and the British Female Historian seamlessly glides across to Perspective B.

---

## 2. Architecture & Slot Matching

Every unit stores its tour metadata in a lazy-loaded JSON sidecar (`public/data/source_tours/<unit_id>.json`), registered in `UNITS_WITH_SOURCE_TOURS` inside `src/engine/source_tour_engine.js` (keeping audio routed via `getAssetUrl()` for seamless Cloudflare R2 hosting):

- **Main Hero Banner (`mode: "banner_intro"`):** Pill `Enter the Scene` (or `Archival Context` on solemn tours), matched via `matchSourceIds: ["<unitId>_<lessonId>_banner"]`. Optional `watchQuestion` field (a natural UK-teacher *Initial Stimulus Material / Layers of Inference* prompt of 14–32 words, `<= 195` chars, zero `"As you listen:"` prefix or imperative mash-up, bridging into the Enquiry Question without duplicating it) renders a slim top `Watch & Listen` strip during playback and an end-of-tour `60-Second Turn & Talk` lower-third hold card (`Q` key toggle; automatic solemn `Listen & Reflect` framing when `tone: "solemn"`).
- **Top-Right Cameo (`mode: "cameo_intro"`):** Desktop `Audio Tour` badge + mobile `< 768px` `Portrait Clue` pill, matched via `matchSourceIds: ["<unitId>_<lessonId>_cameo"]`.
- **In-Lesson Visual Sources & Layer 2 Plates (`mode: "source_tour"`):** Matched via exact `matchSourceIds` (Layer 3 `source.id`, or `<unitId>_<lessonId>_plate_<stage>` for Layer 2 plates) + unique `matchImageSubstrings`.
- **OCR Ancient History (`J198`):** Flagship archaeological/visual tours surface both in `.ocr-hero-card` and inline on the Witness Station / Context Image (upgrading `.ocr-hero-card` to photographic banners + cameos in Queue `#09`).

---

## 3. Mandatory Quality, Safeguarding & Technical Guardrails

1. **Step 0 Eyes-First Pre-Flight (`read_file`):**
   - Visually inspect **EVERY** target image with `read_file` *before* writing scripts or `[originX, originY, scale]` coordinates so the edge-clamped GPU `translate3d` camera lands dead-on literal visual features and catches filename/caption discrepancies.
2. **Pacing & Age-Calibrated Readability (`20–38 seconds`, 3–4 beats):**
   - **KS2 (Ages 7–11):** `15–25s` (`45–60w`), every sentence strictly `<= 22w`, warm History Detective voice, concrete everyday words.
   - **KS3 (Ages 11–14):** `25–38s` (`62–80w`), every sentence strictly `<= 25w`.
   - **GCSE (Ages 14–16):** `25–40s` (`62–82w`), every sentence strictly `<= 30w`, British `-ise` spelling, zero banned Tier-2 bloat.
3. **100% Evergreen Audio Law:**
   - **NEVER** speak current museum/gallery/loan locations (*"hanging today in"*, *"currently in the British Museum"*) in MP3 scripts. Speak only permanent historical facts; put holding repositories in the editable JSON `credit` field only.
4. **50/50 British Male & Female Historian Rotation (`en-GB`):**
   - Checkerboard `male_historian` and `female_historian` (`scripts/studio_voice_registry.mjs`) across every unit so every lesson features both voices.
5. **Solemn Atrocity & Safeguarding Rule:**
   - On `the_shoah` and atrocity/persecution/massacre/slavery visuals, set `"tone": "solemn"` and `"ctaLabel": "Archival Context"` with quiet, dignified memorial pacing (never `"Enter the Scene"` or upbeat hooks).
6. **Contested Modern Conflicts Impartiality Rule (`cme_new` & UK DfE Political Impartiality):**
   - On live contested conflicts like *Conflict in the Middle East (1945–95)*, maintain **strict unit-wide symmetry**: give equal dignity, human specificity, and voice to both Israeli/Jewish and Palestinian/Arab historical experiences. Frame Banner/Cameo hooks around competing hopes, fears, or great-power exclusions rather than partisan blame; apply `"tone": "solemn"` symmetrically to civilian suffering on either side; and stay strictly inside the exam period (`1945–1995`).
7. **Zero Commercial / Sanitization Violations:**
   - 100% commercially cleared imagery (`Public Domain`, `CC0`, `CC BY`, `CC BY-SA`, `OGL v3.0`), registered in `scripts/master_rights_database.json` + recompiled via `node scripts/generate_rights_register_pdf.cjs`. Zero school identifiers.

---

## 4. Verification Checklist Per Batch

1. Run `node scripts/inspect_unit_tour_candidates.mjs <unit_id>` and Eyes-First inspect every target image with `read_file`.
2. Compile MP3s via `node scripts/compile_unit_source_tours.mjs <unit_id>` (SHA-256 hash cache skips unchanged clips at `$0.00`; 50%-off Gemini Batch API fallback).
3. Ensure `<unit_id>` is in `UNITS_WITH_SOURCE_TOURS` in `src/engine/source_tour_engine.js`.
4. Run `node scripts/audit_all_source_tours.mjs` (`0` errors), `node scripts/verify_sanitization.cjs` (`0` issues), and `npm run build` (`< 20,000` files in `dist/` until R2 migration, `0` files `> 25 MiB`, `0` chunks `> 500 kB`).
