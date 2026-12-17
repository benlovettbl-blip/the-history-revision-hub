# Deep Research & Codebase Audit: HistoryStep Lesson Stage Visual Layout

> **Scope:** Non-destructive architectural, visual, and pedagogical audit of HistoryStep's lesson stage cards (`is-unified-stage-card`), using **Enquiry 6 Stage 1** (`data/medieval_world_connected.json` — *Great Zimbabwe & Kilwa*) as the live reference case.
> **Date:** 2026-12-16
> **Status:** Research & visual comparison phase — **zero live files modified**.

---

## 1. Executive Summary

HistoryStep's core lesson stage structure already gets major fundamentals right: a high-contrast enquiry question banner per stage, a 65-character prose measure (`lesson_chrome_v2.css:616`), warm off-white reading surface (`#faf9f6`), and collapsible Layer 3 primary source drawers beneath each narrative stage.

However, a combined cognitive-science review and line-level codebase audit reveals **seven structural and visual friction points** caused by legacy CSS resets, dual-mode styling leftovers, and "box-in-box" nesting—most noticeably:
1. A silent CSS reset (`style.css:258`) that collapses multi-paragraph prose into single unbroken blocks.
2. Competing dark-navy bars and a redundant 4th inner border box that shrink archival photographs by ~35% and leave ~35–40% empty vertical void beneath the left prose column.
3. Unclosed retrieval around the Stage Question (even though `public/data/stage_answers/<unit>.json` already holds structured bullet takeaways for every stage).

---

## 2. Pedagogical & Cognitive-Science Research Synthesis

### 2.1 Richard Mayer — Cognitive Theory of Multimedia Learning (CTML)
- **Spatial Contiguity Principle:** Learners build deeper mental models when prose and corresponding visuals sit cleanly side-by-side without visual speed bumps or dead voids separating them. When an oversized media wrapper forces a `35–40%` empty gap under the left prose column, the right column feels detached and lowers perceived visual balance.
- **Signalling (Cues) Principle:** Visual weight must mirror pedagogical priority. At present, the secondary media toggle bar (`Interactive map | Archival photo`) uses the exact same `#0f172a` dark-navy fill as the primary Stage Question banner—pulling the eye away from the enquiry question.
- **Segmenting Principle:** Working memory handles prose best in short, user-paced chunks (`2` short paragraphs of `3–4` lines) rather than one dense wall of text.
- **Generative Processing:** Asking an advance-organiser question in the stage banner primes attention, but independent learners need an optional self-check loop (*"Check Your Understanding"*) to verify their answer before moving to Stage 2.

### 2.2 John Sweller — Cognitive Load Theory (Classroom Projector vs. Independent Study)
Every HistoryStep lesson card serves two radically different viewing contexts simultaneously:

| Dimension | Front-of-Class Projector / IWB (3–5 m) | Independent Study (Laptop / Tablet) |
| :--- | :--- | :--- |
| **Primary Risk** | Macro-spatial tracking loss; small or heavily padded photos become illegible from the back row; excessive UI chrome creates whole-room visual noise. | Micro-spatial UI fragmentation; confusion over 3 different audio triggers; uncertainty over whether they actually answered the Stage Question. |
| **Design Implication** | Maximise photo size inside the right gallery pane by stripping inner padding/borders; keep the Stage Question clear at `1.05–1.20rem`; keep `Spotlight` accessible without cluttering pupil view. | Restore clean paragraph breaks (`0.85em` gap); label audio controls unambiguously (`Listen` vs. `Bonus Audio`); add a collapsed `Check Your Understanding` drawer for self-testing. |

### 2.3 British Dyslexia Association (BDA 2023) & WCAG 2.2 AA
- **Line Measure & Spacing:** `lesson_chrome_v2.css:616` already enforces `max-width: 65ch` and `line-height: 1.6` on `#faf9f6` warm cream—an excellent foundation.
- **Paragraph Chunking & Bolding Contrast:** BDA recommends short paragraphs separated by clear vertical gaps and bold emphasis used sparingly as visual anchors. In Stage 1, 6 bold spans + dotted glossary underlines inside a visually merged 7-line block create "spot-the-keyword" visual jitter. Under HistoryStep's **`$0.00` TTS Prose Lock**, we can keep the exact authored text untouched while softening visual jitter purely in CSS: restoring paragraph spacing (`margin-bottom: 0.85em`) and tuning `.narrative-text strong` to `font-weight: 650; color: #1e293b` (instead of heavy `700/800` `#0f172a` contrast spikes).
- **Avoid All-Caps Eyebrows:** BDA advises against continuous uppercase text because uniform rectangular letter shapes slow word-silhouette recognition. Changing `.narrative-stage-eyebrow` from `text-transform: uppercase` to crisp sentence/title case improves scan speed.

### 2.4 Gestalt Psychology — Eliminating "Box-in-Box" Nesting
- **Law of Common Region:** Every bordered container (`1px solid #cbd5e1` + shadow + padding) forces the brain to parse ownership boundaries. Currently, Stage 1 nests **four** frames to display one photograph:
  1. `.standard-narrative-container.is-unified-stage-card` (outer rounded card)
  2. `.stage-hook-map-col` (right `#f8fafc` column with `1px` left divider)
  3. `.stage-hook-mode-bar` (`#0f172a` dark bar sitting inside the light column)
  4. `.narrative-visual-plate` (hardcoded white `#ffffff` inner card with `1px` border + `14px 16px` padding + inner `1px` image border)
- Replacing frame 3 with a light segmented pill and removing frame 4 lets the photograph expand naturally across the right column—improving both Gestalt clarity and projector visibility at zero extra height.

### 2.5 Disciplinary History UI (Digital Inquiry Group / Oak National Academy / Counsell)
- Primary sources should feel visually distinct from secondary narrative exposition. Currently, `details.cme-source-drawer > summary` (`style.css:14305`) uses cool grey (`#f1f5f9`), making Source A look like a muted footer bar rather than archival evidence. Shifting Source drawers to a subtle warm archival tint (`#fbf8f1` with a `3px` warm amber-bronze left accent `#b45309`) signals the disciplinary shift from **Narrative (Layer 1)** to **Evidence (Layer 3)**.

---

## 3. Exact Codebase Root-Cause Audit

| # | Observed Issue | Exact File & Line Reference | Why It Happens in Current Code |
| :--- | :--- | :--- | :--- |
| **1** | **Multi-paragraph prose collapses into 1 wall of text** | `style.css:258` (`* { margin: 0; padding: 0; }`) & `style.css:18885` (`.narrative-text p`) | `data/medieval_world_connected.json` Stage 1 actually contains two `<p class="prose-p">` paragraphs, but global `* { margin: 0; }` zeroes paragraph bottom margins and `.narrative-text p` defines no `margin-bottom`. |
| **2** | **Competing second dark navy bar** | `style.css:16537–16577` (`.stage-hook-mode-bar`) | `.stage-hook-mode-bar` is styled with `#0f172a` dark slate (originally designed for dark `.slide-compare-card`), creating a stacked dark bar directly beneath `.unified-stage-header-card`. |
| **3** | **Redundant 4th inner white box & shrunk photo + left void** | `src/engine/lesson_renderer.js:6266` (`visualPlatePaneHtml`) & `style.css:14207` (`stage-hook-map-row`) | Single-plate stages strip the inner card border when `isHeaderUnified` is true (`lesson_renderer.js:6352`), whereas dual map+plate stages (`lesson_renderer.js:6266`) still hardcode `background: #ffffff; border: 1px solid #e2e8f0; padding: 14px 16px` and `max-height: 265px`, leaving wide margins and forcing the right column much taller than the left prose. |
| **4** | **Unclosed Stage Question loop for solo learners** | `public/data/stage_answers/medieval_world_connected.json` & `src/engine/lesson_renderer.js:6399` | Every stage already has 3 verified `passage` bullets and `stems` in `public/data/stage_answers/`, and `proto-stage-check-drawer` already exists in `lesson_renderer.js:6399`, yet it is gated solely to `isAncientPolishPrototype` (`first_british_empire`). |
| **5** | **Three ambiguous audio triggers** | `src/engine/lesson_renderer.js:6111, 6160` & `style.css:19227` | Top-right `🔊` (stage read-aloud), mid-left `Closer Look Audio` pill, and Source A `🔊` lack clear hierarchy. Additionally, `.narrative-cameo-callout` sits in a floating pill above a ~120px void. |
| **6** | **Source A blends in as a muted grey footnote** | `style.css:14292–14313` (`.is-unified-stage-card > details.cme-source-drawer`) | Cool `#f1f5f9` background matches generic UI chrome instead of signalling primary archival evidence. |
| **7** | **Sticky nav bar distractions** | `src/engine/lesson_chrome_v2.css:190–291` | `Start` remains highlighted when Stage 1 fills the screen (scrollspy offset), and `Restore Sidebar` uses a dark solid fill (`#1e293b` / blue) that visually outweighs the `S1–S5` stage rail. |

---

## 4. Two Redesign Directions for Side-by-Side Comparison

### Option A — "Editorial Calm" (Refined Evolution)
Keeps HistoryStep's familiar dark navy Stage Question banner for strong projector anchoring, while fixing all 7 structural issues underneath:
- **Prose:** Restores `0.85em` paragraph gap (`2` clean paragraphs visible immediately), softens bold contrast (`font-weight: 650; color: #1e293b`), changes `.narrative-stage-eyebrow` to clean Title Case.
- **Right Gallery Pane:** Replaces dark `#0f172a` toggle bar with a crisp light segmented pill (`Archival photo` | `Interactive map`), removes the redundant inner white box so the photo fills the column cleanly (`~35%` larger image area), and trims right-pane vertical excess so both columns align.
- **Audio & Pedagogy:** Labels the top-right trigger `Listen` (paired cleanly with `Spotlight`), grounds *Closer Look* as a warm-tinted museum-artefact strip (`Bonus Audio • Kilwa Coins`), and adds a collapsed **`Check Your Understanding`** toggle powered by `stage_answers`.
- **Source A Register:** Warm parchment footer (`#fbf8f1`) with a `3px` warm amber-bronze left accent (`#b45309`), `Archive Source` badge, and labelled `Listen` trigger.

### Option B — "Open Museum Spread" (Light Editorial Architecture)
Goes one step further by eliminating stacked dark navy bars across Stages 1–5 completely:
- **Architectural Light Header:** Replaces the `#0f172a` banner with a crisp `#f8fafc` / `#ffffff` header capped by a `3px` top cobalt rule (`#0284c7`), displaying `Stage 1` + `c. 1250–1450` pills above a slightly larger `1.18rem` Playfair Display Stage Question in deep `#0f172a` ink.
- **Why consider it:** Across a 5-stage scroll, five full-width dark navy banners create visual "striping" fatigue. Option B shifts dark ink dominance *onto the Stage Question itself* and lets the archival photograph carry the richest colour on the page—like a curated museum exhibition guide or *Oak National Academy / BBC Bitesize* editorial spread.
- **Shared improvements:** Includes all the same prose spacing, larger un-boxed gallery plate, light segmented toggle, warm *Closer Look* card, collapsed *Check Your Understanding*, and warm parchment *Source A* register.

---

## 5. Proposed Safe, Phased Rollout Roadmap (Pending Decision)

> **No live files will be edited until you choose a direction (Option A, Option B, or a hybrid).**

1. **Wave 1 — Zero-Risk Structural CSS Wins (Global):**
   - Add `.narrative-text p + p { margin-top: 0.85em; }` (`prose-p` paragraph spacing fix).
   - Replace dark `.stage-hook-mode-bar` with a light segmented pill.
   - Remove the hardcoded inner white box in `visualPlatePaneHtml` (`lesson_renderer.js:6266`) when `isHeaderUnified` is active so photos expand cleanly across the right column.
   - Tune sticky bar scrollspy threshold (`Start` vs `S1`) and quieten `Restore Sidebar`.
2. **Wave 2 — Header, Audio & Source Visual Register (Choice of Option A or B):**
   - Apply chosen stage header treatment (Refined Navy Bar vs. Open Light Editorial Header).
   - Upgrade *Closer Look* chip and Source drawer warm parchment styling + `Listen` labels.
3. **Wave 3 — Retrieval Loop Closure:**
   - Enable the collapsed `Check Your Understanding` drawer across units backed by existing `public/data/stage_answers/<unit>.json` (zero prose re-authoring, `$0.00` TTS cost).
