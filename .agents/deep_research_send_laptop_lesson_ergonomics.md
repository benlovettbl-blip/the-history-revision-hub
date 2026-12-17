# Deep Research & Codebase Audit: SEND & Laptop User Ergonomics in HistoryStep

> **Scope:** Practical Universal Design for Learning (UDL) ergonomics, split-pane reading/typing synchronization, deterministic `stage_answers` quality rules across all 58 units (`2,866` stages), and OCR Ancient History alignment guidance.
> **Date:** 2026-12-16
> **Status:** Research & audit only — **zero live files modified**.

---

## 1. Design Principle for Zero-Login Software: Voluntary Progressive Disclosure

Because HistoryStep stores zero pupil accounts and does not identify who is sitting at the keyboard, **scaffold fading cannot be automated per user**. The system must stay **100% consistent as a single engine** while avoiding over-scaffolding higher-attaining pupils or leaving SEND pupils staring at a blank screen.

The evidence-aligned fit for zero-login classrooms is **UDL Opt-In Progressive Disclosure** (aligned with cognitive-load research on working memory, dyslexia, and dysgraphia):

1. **Default State (Zero Scaffolds Visible):** Stage card shows only the light Title-Top header, clean `0.85em`-spaced paragraphs, zero-crop archival media, and the docked bottom **Stage Question** bar with quiet `Hints` and `Answers` buttons (plus `Write Answer` when Typing Mode is ON).
2. **`Hints` Layer (Minimal Cognitive Nudge):** Reveals 2–3 word memory cues only when clicked, keeping the pupil responsible for constructing the historical explanation.
3. **Tucked Starter (`Need a sentence starter?`):** Nested quietly inside the bottom of `Hints` (and optionally surfaced directly when `Easy Read` is active) so analytical sentence frames never clutter the board or spoon-feed mainstream pupils, yet remain one click away for dysgraphic/SEND writers.
4. **Full-Context `Answers` + Discrete `+` Stretch:**
   - **Core Answers (`1–4` vertical bullets):** Direct *"Evidence → So What"* bullets grounded strictly in the paragraph the pupil read (no forced 3-column quota).
   - **Discrete `+` Stretch Chip:** A subtle `+` toggle beside `Answers` (or at the bottom of the answer list) across all Key Stages (KS2, KS3, GCSE) that expands the `Wider Context` bullets for high-attaining learners without making mainstream/SEND pupils feel they missed facts outside the passage.
   - **Real-Only `Watch Out` (Refutation Text):** Shown only when genuinely authored (suppressed deterministically when boilerplate/empty), reinforcing conceptual change by contrasting the common historical trap with the evidence.

---

## 2. Reading + Typing Split-Pane Ergonomics (Dyslexia, Dysgraphia & Working Memory)

When dyslexic or dysgraphic pupils type answers while reading historical prose, **context-switching across scroll gaps drains Baddeley's phonological loop and central executive**. HistoryStep's `41vw` non-occluding right-hand Writing Dock (`src/engine/writing_workspace.css:243–282`) + auto-collapsing left sidebar (`1024px–1680px`) solves scroll-hunting cleanly—**except for one live CSS bug uncovered during this audit**:

### Real Live Bug Caught in `src/engine/writing_workspace.css:258–267`
```css
/* CURRENT (Broken on CSS Grid cards): */
body.hh-writing-dock-open .narrative-visual-row,
body.hh-writing-dock-open .stage-hook-map-row {
  flex-direction: column !important;
}
```
Because `.standard-narrative-container.is-unified-stage-card > .narrative-visual-row` and `> .stage-hook-map-row` use **`display: grid !important`** (`style.css:14175, 14206`), `flex-direction: column !important` does **nothing** on unified cards. On a `1366×768` or `1440px` school laptop with the `41vw` Writing Dock open, the remaining `59vw` lesson pane still tries to squeeze prose beside a `300px–340px` media column!

**Fix (when Wave 1 runs):**
- Change `writing_workspace.css:258–267` to `grid-template-columns: 1fr !important;` (with `grid-column: 1 !important; grid-row: auto !important;`) so the archival plate stacks cleanly beneath the prose whenever the Writing Dock is open, preserving a comfortable `60–65ch` reading measure alongside the typing box.
- Keep **`Listen`** prominently in the light Title-Top header so dyslexic learners can replay Studio audio hands-free while drafting in the Dock.

---

## 3. Synchronising Laptop Mode (`Typing Mode`) With Option B2 & Spotlight Removal

[writing_workspace.js](file:///c:/Projects/the-history-revision-hub/src/engine/writing_workspace.js#L507-L588) already reads `Hints`, `Keywords`, `Stems`, and `Watch Out` from the exact same `public/data/stage_answers/<unit>.json` bank. Removing `Spotlight` and moving the Stage Question to the bottom bar unifies Teacher-on-Board, Solo Reviser, and Laptop/SEND Pupil into **one synchronised engine**, provided these **4 exact code hooks** are updated:

| # | File & Line | Current Behaviour | Required Sync Update |
| :--- | :--- | :--- | :--- |
| **1** | `src/engine/laptop_mode.js:2074` & `src/engine/writing_workspace.js:528` | Reads `.stage-banner-question` from top header | Read the bottom Stage Question element (`data-stage-question` / `.stage-question-prompt`) so Typing Dock & `.doc` exports never print the Stage Title by mistake. |
| **2** | `src/engine/laptop_mode.js:2091` | Appends `Write` pill into `.narrative-chunk-audio` (top header) | Dock `.hh-write-trigger-pill` (`Write Answer`) onto the bottom Stage Question bar right beside `Hints` and `Answers`. |
| **3** | `src/engine/laptop_mode.js:2062` | Finds OCR button slot via `.stage-spotlight-btn` | Target a dedicated `.ocr-beat-actions` selector so removing Spotlight never orphans OCR `Write` pills. |
| **4** | `src/engine/writing_workspace.css:19–24` | Hides Spotlight buttons during Typing Mode | Remove obsolete Spotlight-suppression rules once Spotlight is removed. |

---

## 4. Deterministic Quality Gate for `Watch Out` & `Hints` (`58` Units / `2,866` Stages)

A full automated audit of `public/data/stage_answers/*.json` shows **zero manual guesswork is needed** to separate genuinely authored misconceptions from script-generated fallback filler:

- **Total stages audited:** `2,866` across `58` units (`2,297` with 3 passage points, `563` with 4, `5` with 2, `1` with 5).
- **Authored `Watch Out` (`2,719` stages — `94.9%`):** Real historical misconceptions (e.g. *"Germany was never invaded in 1918..."*, *"Julius Caesar raided Britain in 55 and 54 BC, then sailed away..."*).
- **Boilerplate `Watch Out` (`147` stages — `5.1%`):** **100%** start with the exact string `"Link facts directly to the question:"`.
- **Generic `Hints` (`452` hints across fallback stages):** **100%** match `/^Key point \d+$/i` (`"Key point 1"`, `"Key point 2"`, `"Key point 3"`).

### Deterministic Runtime Filter Rule
1. **`Watch out`:** Render ONLY if `watch_out.trim().length >= 20` AND `!/^Link facts directly to the question:/i.test(watch_out.trim())`. Otherwise omit silently.
2. **`Hints`:** Filter out any hint matching `/^Key point \d+$/i`. If no real hints remain on a fallback stage, hide the `Hints` button cleanly for that stage rather than showing `"Key point 1 / 2 / 3"`.
3. **`+` Stretch (`Wider context`):** Render the discrete `+` toggle ONLY when `Array.isArray(context) && context.length > 0`.

### Units Flagged by Audit (for Optional Future Authoring)
- **Full fallback (`stage_answers` generated from prose only):** `age_of_revolutions` (`35` stages), `interwar_ww2` (`30`), `medieval_world_connected` (`30`), `us_civil_rights` (`35`).
- **Partial fallback:** `russia_soviet_union` (`9` boilerplate `watch_out`), `post_war_britain` (`5` fallback stages), `aqa_power_people` (`30` stages with generic hints, authored `watch_out`), `aqa_conflict_ww1` (`2` generic hints), `ks2_ancient_egypt` / `ks2_romans` / `water_and_sanitation` (`1` boilerplate `watch_out` each).

---

## 5. Guidance on OCR Ancient History (`src/engine/ancient_lesson_renderer.js`)

The 4 OCR GCSE J198 units (`ocr_persian_empire`, `ocr_alexander`, `ocr_foundations_of_rome`, `ocr_cleopatra`) run on `ancient_lesson_renderer.js` **intentionally** because OCR Ancient History requires specialist exam-board tools that the other 54 units don't have:
- Interleaved **Prescribed Set Text** extracts (Herodotus, Plutarch, Livy, etc.) + Set Text Modal
- Interactive **3D Flip Coins** (obverse/reverse) & Relief Hotspot Labs
- Tap-to-hear **Classical Pronunciation** & 5-mark SPaG sprint
- **Myth vs. Archaeologist's Spade** cards & AO1/AO2/AO3 Green-Quote Examiner Trap Detector

**Recommended Strategy:**
1. **Do NOT force OCR onto `lesson_renderer.js`**, or you would lose those specialist J198 tools.
2. **During Wave 1 (main 54-unit rollout):** Keep OCR safe by only removing its dead `Spotlight` button and giving it a stable `.ocr-beat-actions` anchor for Laptop Mode.
3. **In a dedicated follow-up conversation:** Visually align OCR's `.ocr-beat-station` card shell to the same **Option B2 light Title-Top + bottom Stage Question (`Hints` / `Answers` / `+` / `Write`)** grammar so every unit across HistoryStep shares one unmistakable visual family while keeping OCR's Classical labs intact.
