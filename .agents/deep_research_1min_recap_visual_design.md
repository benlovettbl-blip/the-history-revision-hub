# Deep Research: Visual Design & Classroom Ergonomics for `1-Min Recaps`

> **Archived:** 22 Dec 2026 | **Mirrored to:** `G:\My Drive\Antigravity Projects\Deep Research\deep_research_1min_recap_visual_design.md`  
> **Scope:** Web App & Classroom Projector Player (`src/rapid_map_player.js`) — HistoryStep Warm Cream Classroom Standard  
> **Applies to:** `1-Min Recaps` interactive modal player (`weimar_nazi_germany`, `cme_new`, and future GCSE rollouts). *Excludes:* YouTube/Instagram `9:16` Shorts feed renders (`deep_research_youtube_shorts_v4_spec.md`), which operate under mobile scroll-stop rules.

---

## 1. Why the Previous Dark Neon Palette Needed Redesigning

The initial `1-Min Recaps` web modal inherited a dark navy + neon rainbow palette (`#070B14` backdrop + cyan, amber, coral, gold, emerald, and indigo) directly from the vertical YouTube Shorts specification. That palette solved mobile feed scroll-stopping, **not** classroom projection, dyslexic reading comfort, or HistoryStep's whole-app role separation:

- **Full Enquiry Lesson:** deep reading, primary sources, structured writing.
- **2-Min Quick Stories:** authentic archival photographs + BBC Radio 4 documentary narrative.
- **1-Min Recaps:** distraction-free knowledge skeleton (3 core facts + 1 weighed judgement + `Hide & Blurt` + silent `Going Deeper`).

Adding photographs to `1-Min Recaps` duplicates `2-Min Stories` and increases visual load. Instead, `1-Min Recaps` earns its place as the **calmest, fastest, highest-legibility screen in the app**.

---

## 2. Four Evidence Pillars Driving the Redesign

### Pillar A: British Dyslexia Association (BDA) Style Guide (2023+)
- **No stark glare or halation:** Avoid pure white (`#FFFFFF`) dazzling backgrounds *and* pure white-on-black (`#FFFFFF` on `#000000`) dark modes, which trigger letter shimmering and astigmatic halation.
- **Warm cream default + heritage navy ink:** `#F4EFE6` outer backdrop / `#FAF7F0` stage canvas paired with `#0C2340` ink delivers **>13:1 contrast** (comfortably clearing WCAG AAA `7:1`) with gentle matte paper warmth.
- **Safe colour pairings & typography:** Avoid red/green/pink pairings for colour-vision deficiency; use clean sans-serif (`Inter` / `Outfit`), bold-only emphasis (zero italics/underlines), left-aligned text, and restrained title-case eyebrows instead of shouting ALL-CAPS blocks.

### Pillar B: Classroom Projector vs. Emissive Flat-Panel Physics
- **Projectors cannot project black:** In daylight-lit UK classrooms, dark-mode backdrops wash out into muddy grey, slashing perceived contrast for back-row pupils. Positive polarity (dark ink on light cream) stays crisp on both reflective projectors and interactive flat panels, and visual ergonomics research (NN/g & reading performance studies) links positive contrast to faster reading and lower error rates.
- **Calm Soft Slate Dark Mode (1-tap toggle):** A quiet `Dark` toggle (`#0F172A` / `#161F30` slate, `#E8ECF2` soft off-white ink — never pure black/white) supports evening revision, darkened media rooms, and photophobic learners, stored solely in `sessionStorage` (zero cookies).

### Pillar C: Oliver Caviglioli (*Dual Coding with Teachers*) & Sweller's Cognitive Load Theory
- **Strict 3-role colour restraint:** Retire the 6-colour rainbow. Every colour on screen carries **exactly one semantic meaning**:
  1. **Neutral Stone / Cream (`#DDD4C3` / `#FFFFFF`):** All 3 factor boxes in resting state (calm structure, zero competing accents).
  2. **Spotlight Colour (`Oxford Blue #1D4ED8` in Pass 1 · `Warm Ochre #B45309` in Pass 2):** Strictly marks the *currently spoken* box.
  3. **Botanical Emerald (`#047857`):** Reserved exclusively for the **Verdict card** and the **single winning / decisive factor**.
- **Keep already-taught boxes legible (`opacity: 0.84`):** Instead of heavily fading non-active boxes (`0.62`), maintain crisp readability for projector viewing while spotlighting the active box with border weight and subtle ring glow.

### Pillar D: Richard Mayer's CTML (Signaling, Spatial Contiguity & Redundancy)
- **Signaling:** A clear `1. Key Facts → 2. Weigh & Verdict` phase indicator beside the question (clickable to jump straight to Pass 2) plus a vertical **Pass-2 Landmark Notch** on the progress scrub bar makes the 2-pass structure obvious on first glance.
- **Spatial Contiguity:** Place the silent `Going Deeper` panel in the right column directly opposite Boxes 1–3 (`1 · / 2 · / 3 ·`), aligning right-column bottom flush with Box 3 (`0px` wasted void, `0px` injected bloat inside left core boxes).
- **Redundancy Principle:** Spoken narration + crisp visual chips + identical full-sentence captions can split weaker readers' attention. Keep the **Spoken Recap** caption bar compact, fixed-height (`76px` desktop / `46px` mobile), and give pupils/teachers a 1-tap **`Captions`** toggle (`ON` by default for deaf/mute/SEND access; `OFF` for clean narration without shifting any element).

---

## 3. Historical Knowledge Design: Always-On Silent `Going Deeper`

Unlike maths, historical knowledge is fluid — there is no rigid boundary separating "Grade 4 facts" from "Grade 8–9 facts". Locking extra named specifics and alternative arguments behind a `"Grade 8–9"` toggle implies an artificial ceiling and creates extra click friction.

**Adopted Standard:**
- **Rename:** Retire `"Grade 8–9"` → **`Going Deeper`** (*"Extra detail to read at your own pace"*).
- **Always visible silently:** Keep the spoken audio track tight (`~45–55s`) on the **mandatory specification-locked Core** so weaker readers are never overloaded, while `Going Deeper` (`1 / 2 / 3` specifics + **`Or argue:`** counter-argument inside the Verdict card) sits quietly on screen for every learner.
- **Word-Lock Guardrail:** No mandatory specification phrase (e.g., *1964 Cairo Conference*, *UAR*, *Israeli reprisals*, *Beauty of Labour*, *concentration camps*) may ever live *only* inside silent `Going Deeper` — every exam-stem trigger must appear in the **spoken Core** (`scripts/audit_gcse_spec_word_lock.cjs`).
- **Hide & Blurt Parity:** Both `Going Deeper` and `Or argue:` blur cleanly under `.hrm-blurt .hrm-mask` until clicked to peek (`0.00px` layout shift).

---

## 4. Target Prototype Palette Tokens

| Token Role | Warm Cream (Default) | Calm Slate Dark (Toggle) |
| :--- | :--- | :--- |
| Backdrop | `#F4EFE6` | `#0F172A` |
| Stage / Header | `#FAF7F0` | `#161F30` / `#111827` |
| Card Surface | `#FFFFFF` | `#1E293B` |
| Muted Surface (`Going Deeper`) | `#F6F2EA` | `#162032` |
| Primary Ink | `#0C2340` (>13:1) | `#E8ECF2` |
| Secondary / Muted Ink | `#334155` / `#5C6675` | `#CBD5E1` / `#94A3B8` |
| Hairline Border | `#DDD4C3` | `#334155` |
| Pass 1 Active (Oxford Blue) | `#1D4ED8` / `#EFF6FF` | `#60A5FA` / `#172554` |
| Pass 2 Active (Warm Ochre) | `#B45309` / `#FFFBEB` | `#F59E0B` / `#271E12` |
| Verdict & Winner (Emerald) | `#047857` / `#ECFDF5` | `#34D399` / `#06382B` |
