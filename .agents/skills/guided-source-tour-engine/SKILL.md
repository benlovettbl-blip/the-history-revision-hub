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
3. **Anti-Repetition Craft Law (All Tours — Single-Voice & Two-Voice):**
   - **Ban Stock Openers & Closers:** Never default to repetitive `[Place], [Date] — <short pause>` cold-open templates or monotonous `"Step back..."` pull-back closers. Weave place and date naturally into the narrative where it earns its keep, and vary how tours open (drop straight into a physical clue, a human contradiction, a gesture, a sharp quote, or an unanswered puzzle) and how they land on the final zoom-out.
4. **Teacher as Conductor (Strict Click-on-Demand & `Pause & Predict`):**
   - Guided Audio Tours MUST remain strictly **click-to-open** — never auto-chained into the top-right lesson narrative reader. Our Global Audio Collision Guard automatically pauses any other page audio whenever a tour plays.
   - **`Pause & Predict` Mode (LIVE):** The tour modal includes a `Pause between beats` toggle in `src/engine/source_tour_engine.js` so teachers projecting on a whiteboard can auto-pause between beats for quick class questioning before tapping `Space` for the next zoom reveal. Author beats with clean mini-cliffhangers so pausing after Beat 1 or Beat 2 feels natural.
   - **Two-Voice Contrast (`perspective_pair` / Diptychs):** On paired competing-perspective sources (e.g. `cme_new`), use two contrasting voices (`Lens 1` / `Lens 2` or British Male / Female Historians) so perspective shifts are audible as well as visual.

---

## 2. Architecture & Slot Matching

Every unit stores its tour metadata in a lazy-loaded JSON sidecar (`public/data/source_tours/<unit_id>.json`), registered in `UNITS_WITH_SOURCE_TOURS` inside `src/engine/source_tour_engine.js` (keeping audio routed via `getAssetUrl()` for seamless Cloudflare R2 hosting):

- **Main Hero Banner (`mode: "banner_intro"`):** Pill `Enter the Scene` (or `Archival Context` on solemn tours), matched via `matchSourceIds: ["<unitId>_<lessonId>_banner"]`. **Mandatory `watchQuestion` on every new banner:** a natural UK-teacher *Initial Stimulus Material / Layers of Inference* prompt of 14–32 words (`<= 195` chars, zero `"As you listen:"` prefix or imperative mash-up, bridging into the Enquiry Question without duplicating it) that renders a slim top `Watch & Listen` strip during playback and an end-of-tour `60-Second Turn & Talk` lower-third hold card (`Q` key toggle; automatic solemn `Listen & Reflect` framing when `tone: "solemn"`).
- **Key Individual Portrait Audio (`mode: "portrait_audio"`):** Surfacing exclusively inside **Key Individual** dossiers (`src/key_individuals.js`) and clickable inline prose name popovers (`src/engine/narrative_annotator.js`) via `getPortraitAudioForPerson()`, plus exact-image active-lesson plate/source fallback (`getSourceTourForAsset` Pass 3, suppressed if a `source_tour` or `Masterpiece` owns that image). The legacy `cameo_intro` concept and `heroCameo` slots in `iconic_lesson_visuals.js` are permanently retired (`archived_cameo` entries remain dormant on disk with zero UI surface; never author new `cameo_intro` or `heroCameo` slots).
- **In-Lesson Visual Sources & Layer 2 Plates (`mode: "source_tour"`):** Matched via exact `matchSourceIds` (Layer 3 `source.id`, or `<unitId>_<lessonId>_plate_<stage>` for Layer 2 plates) + unique `matchImageSubstrings`.
- **Unit Overtures (`mode: "unit_overture"`):** Unit-level opening documentary overtures (`<unitPrefix>_unit_cover`) registered in `UNITS_WITH_OVERTURES` inside `src/engine/source_tour_engine.js`.
- **OCR Ancient History (`J198`):** Flagship archaeological/visual tours surface in `.ocr-hero-card` (`Enter the Scene`) and inline on the Witness Station / Context Image (zero standalone cameo buttons in the banner or `.ocr-sticky-dock`).

---

## 3. Mandatory Quality, Safeguarding & Technical Guardrails

1. **Step 0 Eyes-First Pre-Flight (`read_file`):**
   - Visually inspect **EVERY** target image with `read_file` *before* writing scripts or `[originX, originY, scale]` coordinates so the edge-clamped GPU `translate3d` camera lands dead-on literal visual features and catches filename/caption discrepancies.
2. **Pacing & Age-Calibrated Readability (`20–38 seconds`, 3–4 beats):**
   - **KS2 (Ages 7–11):** `15–25s` (`45–60w`), every sentence strictly `<= 22w`, warm History Detective voice, concrete everyday words.
   - **KS3 (Ages 11–14):** `25–38s` (`62–80w`), every sentence strictly `<= 25w`.
   - **GCSE (Ages 14–16):** `25–40s` (`62–82w`), every sentence strictly `<= 30w`, British `-ise` spelling, zero banned Tier-2 bloat.
3. **100% Evergreen Audio Law:**
   - **NEVER** speak current museum/gallery/loan locations (*"hanging today in"*, *"currently in the British Museum"*), **mutable curriculum/slot identifiers** (`Source A–E`, `KT X.Y`, `Lesson N`, `Enquiry N`, `Stage N`), or **raw credit/metadata boilerplate** (`(Public Domain / IWM)`, `Adapted composite reflecting...`) in MP3 scripts. Always identify each artefact by its real historical subject, date, and maker/origin so audio stays 100% evergreen across source reorders, exam boards, and Museum views. Put holding repositories and provenance metadata in the editable JSON `credit` / `eyebrow` fields only.
4. **50/50 British Male & Female Historian Rotation (`en-GB`):**
   - Checkerboard `male_historian` and `female_historian` (`scripts/studio_voice_registry.mjs`) across every unit so every lesson features both voices.
5. **Solemn Atrocity & Safeguarding Rule:**
   - On `the_shoah` and atrocity/persecution/massacre/slavery visuals, set `"tone": "solemn"` and `"ctaLabel": "Archival Context"` with quiet, dignified memorial pacing (never `"Enter the Scene"` or upbeat hooks).
6. **Contested Modern Conflicts Impartiality Rule (`cme_new` & UK DfE Political Impartiality):**
   - On live contested conflicts like *Conflict in the Middle East (1945–95)*, maintain **strict unit-wide symmetry**: give equal dignity, human specificity, and voice to both Israeli/Jewish and Palestinian/Arab historical experiences. Frame Banner/Cameo hooks around competing hopes, fears, or great-power exclusions rather than partisan blame; apply `"tone": "solemn"` symmetrically to civilian suffering on either side; and stay strictly inside the exam period (`1945–1995`).
7. **Zero Commercial / Sanitization Violations:**
   - 100% commercially cleared imagery (`Public Domain`, `CC0`, `CC BY`, `CC BY-SA`, `OGL v3.0`), registered in `scripts/master_rights_database.json` + recompiled via `node scripts/generate_rights_register_pdf.cjs`. Zero school identifiers.
8. **Zero Programmatic Templates, Zero Dummy Coordinates & Mandatory Ears-First Spot-Check (A-Level / New-Unit Law):**
   - **Hard Ban on Programmatic Narration Fallbacks:** Build scripts may automate IDs, credits, and wiring, **never** spoken narration or pan/zoom coordinates. Generic chapter labels (`Look Closely`, `Notice the Detail`, `Big Picture`, `Setting the Scene`, `Examine the Record`, `Provenance & Frame`, `Observe the Evidence`), copy-paste boilerplate closers, and dummy coordinate triplets (`46,42,1.45 → 56,50,1.65 → 50,45,1.15` or `50,45 → 50,42 → 50,50`) are hard-blocked inside `scripts/compile_unit_source_tours.mjs` (pre-TTS) and `scripts/audit_all_source_tours.mjs`.
   - **Verified Bespoke Reuse Only:** When a new board shares archival imagery with an existing unit, only reuse from a verified Eyes-First bespoke unit (never place an unaudited sibling ahead of mature bespoke units).
   - **Mandatory Ears-First Verification:** After compiling MP3s, listen to at least **2–3 newly generated MP3s** per unit (`read_file` on the `.mp3`) alongside the images they describe to verify natural British broadcast phrasing, exact visual match, and zero spoken metadata before syncing to R2 or marking a unit live.

---

## 4. Two-Voice Masterpiece Gallery Standard (`masterpiece_gallery.json`)

Two-Voice Broadcast Stories power **The Gallery** and surface inside matched curriculum lessons as gold **Hero Pills** (`Two-Voice Story (MM:SS)`) and auto-upgraded **Layer 3 source drawers**.

1. **Template-Free Conversational Craft (Smarthistory-Inspired, Zero Script Formulas):**
   - **Co-Discover, Don't Lecture:** Aim for the effortless *"two sharp friends standing side-by-side in front of an object"* feel — one voice spots a physical clue, brushstroke, inscription, or visual oddity, and the other flips its meaning or raises the stakes. Never write two narrators taking turns reading alternating textbook paragraphs.
   - **Voice the Viewer's Honest Question:** Let one narrator ask the natural question a pupil is thinking (*"Hang on — why aren't they fighting?"* / *"How do we even know they're Persians?"*) so historical context arrives as a warm, live answer rather than an unprompted lecture.
   - **Asymmetric Rhythm & Micro-Turns:** Mix `1–2` crisp **3–10 word micro-turns** (*"Wait — look just below her elbow."*, *"Exactly, and that's the trap."*) between fuller `20–30 word` reveals. Use per-beat `style` cues (e.g. *intrigued, leaning in*; *dry British wit, jumping in*; *quietly lowering voice*) and variable `pauseAfterSec` (`0`–`0.05s` before a snappy jump-in; `0.35s` to let a big reveal breathe; default `0.20s`) to break the radio-announcer metronome.
   - **Ban Stock Openers & Closers:** Strictly avoid copy-pasting `[Place], [Date] — <short pause>` openers or `"Step back..."` pull-back closers. Open inside the image, mystery, irony, or human stake, and close on a **perspective shift or fresh lens** that reframes what the viewer first assumed.
   - **Object-Led Voices & Tone Variety:** Let the artefact dictate the voice pairing (*Historian + Painter’s Eye*, *Curator’s Eye*, *Cartoonist’s Eye*, or *Lens 1 / Lens 2* diptychs) and beat count (`6–9` beats). Keep genuine tonal variety — solemn atrocity works and contested-conflict diptychs stay quieter and more measured than lively satirical cartoons or paintings. Optional `painterTrack` micro-biographies (`~35–45s`) are encouraged for major makers where biography sharpens the source.
2. **Non-Negotiable Technical & Editorial Guardrails:**
   - **Eyes-First & Exact Hotspots:** Inspect every candidate image with `read_file` before authoring beats or `visualDare` (`targetX`, `targetY`, `radius`) coordinates so camera pans and tap dares land dead-on real details.
   - **Commercial Clearance, Evergreen & Safeguarding:** 100% commercial-cleared imagery registered in `scripts/master_rights_database.json` + `generate_rights_register_pdf.cjs`; 100% Evergreen Audio Law; solemn dignity on atrocities; strict symmetry on contested conflicts; add to `HOMEPAGE_SPOTLIGHT_POOL_KS2` **only** if genuinely KS2-safe.
   - **Compilation & 3-File Wiring:** Author specs in `data/source_tours_specs/masterpiece_gallery.json`, compile directly in Gemini Studio Voices via `node scripts/compile_gallery_dialogue_tours.mjs --batch --only=<id>` (`0.20s` conversational breaths, `1.85s` final linger, `0` Edge fallbacks), delta-sync via `npm run sync:audio:r2`, and wire all 3 registries: `src/data/masterpieces_data.js`, `src/data/lesson_masterpiece_map.js`, and `src/masterpiece_studio.js`.

---

## 5. Verification Checklist Per Batch

1. Run `node scripts/inspect_unit_tour_candidates.mjs <unit_id>` and Eyes-First inspect every target image with `read_file`.
2. Compile MP3s via `node scripts/compile_unit_source_tours.mjs <unit_id>` (or `compile_gallery_dialogue_tours.mjs` for Two-Voice Gallery stories; SHA-256 hash cache skips unchanged clips at `$0.00`; pre-TTS Craft & Hygiene Gates block templates, dummy coords, and truncations before any TTS spend).
3. **Ears-First Spot-Check:** Open and listen to at least 2–3 newly compiled `.mp3` files via `read_file` against their images to verify visual accuracy and broadcast pacing.
4. Sync new MP3s to Cloudflare R2 via `npm run sync:audio:r2`.
5. Ensure `<unit_id>` is in `UNITS_WITH_SOURCE_TOURS` in `src/engine/source_tour_engine.js` (and `UNITS_WITH_OVERTURES` if adding an overture).
6. Run `node scripts/audit_all_source_tours.mjs <unit_id>` (`0` errors, strict Evergreen + Craft Gates ON), `node scripts/verify_sanitization.cjs` (`0` issues), and `npm run build` (`< 20,000` files in `dist/` until R2 migration, `0` files `> 25 MiB`, `0` chunks `> 500 kB`).
