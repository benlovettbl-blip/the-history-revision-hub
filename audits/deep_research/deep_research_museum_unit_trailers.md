# Deep Research Brief: Museum-Guided Theatrical Unit Trailers (`Gen-2`)

**Date:** 14 December 2026  
**Scope:** HistoryStep Unit Overtures (`data/unit_overtures_specs/*.json`), starting with the **Medieval World Connected (`medieval_world_connected`)** pilot  
**Pedagogical & Production Purpose:** Synthesize cognitive psychology, museum object storytelling, and documentary trailer editing into a practical, creative-first blueprint for 75–90 second Day-1 and Final-Lesson unit trailers.

---

## 1. Executive Synthesis (And Where to Take Academic Rules With a Pinch of Salt)

| Research Domain | Core Finding | How HistoryStep Applies It | "Pinch of Salt" Creative Calibration |
| :--- | :--- | :--- | :--- |
| **Loewenstein’s Information-Gap Theory (1994)** | Curiosity peaks when learners recognise a specific missing piece between what they *think* they know and what the evidence shows—not in total ignorance, and not when everything is explained up front. | Open inside a familiar misconception (*"Mud, knights, stone castles in Western Europe—right?"*), then disrupt it immediately with an anomaly (Mansa Musa on the 1375 Catalan Atlas). Never summarise Enquiries 1–6. | Do not turn the trailer into a dry puzzle worksheet. Keep the mystery alive at pace so pupils *feel* the scale of the world before Lesson 1 begins. |
| **Neil MacGregor (*A History of the World in 100 Objects*, 2010) & Polyphonic Museums** | Physical objects act as "prisms"—especially pocket-sized everyday artefacts that give voice to merchants, artisans, and non-elite communities left out of royal chronicles. Polyphonic curation challenges single-voice institutional authority. | Pair our **2-voice Co-Curators** (`Chronicle Lens` vs `Curator Lens`) using each unit’s `curatorDebate` (`Claim A` vs `Claim B`). Tease 2–3 museum objects as unanswered visual riddles (**Zero-Spoiler Museum Riddle Law**). | A trailer is **75–90 seconds**, not a 15-minute Radio 4 essay. Never explain or solve the museum hypotheses on screen; flash the object, drop the riddle, and move. |
| **Three-Act Documentary Trailer Craft** | Effective documentary trailers follow a compressed 3-Act arc: *Act I (Disrupt & Hook)* → *Act II (Escalate Conflict & Contrast)* → *Act III (Silence Drop & Button Question)*. Contrast between fast cuts and stillness makes the final question land. | Use variable pacing: unhurried mystery zoom in Act I, crisp `hard` cuts + Monument-vs-Object `compareImages` diptychs + 4–9 word micro-turns in Act II, and a `dip-black` + `0.85s` **Silence Drop** into Act III’s Big Enquiry Question. | Avoid Hollywood clichés (*braaams*, trailer-voice growls, synthetic choir swells). Keep **BBC Prestige Documentary** vocal warmth and acoustic chamber/world instrumentation. |
| **Mayer’s Cognitive Theory of Multimedia Learning** | Redundant identical on-screen paragraphs + narration can overload working memory, and intrusive music/lyrics compete with dense verbal explanation (*Coherence Principle*). | Keep spoken beats crisp (`12–28 words` per turn), use clean era pills + optional `Visual Only` projection mode (`Key: V`), keep score strictly instrumental and low-passed `< 5.2 kHz`, duck `-18 to -20 dB` under speech, and provide 1-click `Music: On/Off` (plus `noScore: true` on solemn atrocity units). | **Take Mayer’s "zero music" rule with a pinch of salt here.** Mayer tested dense procedural instruction, not a 90s emotional curiosity hook. Stripping music entirely from a Day-1 trailer flattens awe and anticipation; careful ducking + a `Music: On/Off` accessibility toggle gives teachers cinema impact *and* SEND control. |

---

## 2. The Four Core Principles of Gen-2 Museum-Guided Trailers

### A. Argument & Riddle Over Syllabus Checklist
Gen-1 overtures marched linearly through Lesson 1 → 2 → 3 → 4 → 5, producing polite audio summaries. Gen-2 trailers treat the unit’s **Big Enquiry Question** and **Museum Curator’s Debate (`Claim A` vs `Claim B`)** as the spine:
1. **Act I — Disrupt the Myth (`0:00–0:20`):** Start *inside* a visual detail (`startScale: 2.15`) and a common pupil assumption, then pull back to break the frame.
2. **Act II — Monument vs Pocket Object (`0:20–0:58`):** Collide grand scale (mosques, sieges, citadels, sea routes) against intimate museum finds (a `1.7 cm` stamped glass disc, a silver coin in a Viking hoard, a port dinner bowl). Every Museum mention must obey the **Zero-Spoiler Museum Riddle Law**—pose the mystery, never reveal the answer stored in `src/data/unit_relics.js` or Page 14 of the Pupil Workbook.
3. **Act III — The Silence Drop & Big Question (`0:58–1:18`):** Cut the percussion and drop the instrumental bed to near-silence (`scoreDrop: true`) right before the closing turn, then land slowly on the **Big Enquiry Question** and swell the final chord over the Day-1 / Final-Lesson `60-Second Turn & Talk` dilemma card.

### B. Conversational Chemistry (Two Lenses, Not Baton-Passing)
Rather than two narrators reading alternating paragraphs with identical style prompts and `0.35s` gaps:
- Give each beat an intentional vocal direction (`style`) matched to its Act (quiet curiosity → lively challenge → urgent momentum → hushed mystery → deliberate gravitas).
- Vary `pauseAfterSec` (`0.08s` for tight banter handoffs; `0.72–0.85s` for genuine visual/musical breath before an act shift).
- Use `ttsText` whenever clean academic orthography (e.g., `Córdoba`) could trip TTS phonetics (`Cordoba`).

### C. Visual Grammar Using Existing Archival Plates
Gen-2 extends `source_tour_engine.js` with minimal, zero-bloat primitives:
- **Mystery Crop Zoom-Out:** Start tight (`startScale: 2.0–2.25`) on one provocative detail and pull out to reveal context.
- **Cut Grammar (`cutMode`):** `crossfade` (smooth `1.15s` dissolves in Act I/III), `hard` (`0.16s` crisp montage cuts in Act II), and `dip-black` (brief black breath before Act III).
- **Split-Frame Diptych (`compareImages`):** Two archival plates side-by-side (`Chronicles & Courts` vs `Museum Mystery #1`), visually staging the historiographical clash without adding text clutter.
- **Framing Discipline:** Always inspect every artefact and plate via `read_file` before setting `objectPosition`, `originX`, `originY`, and `startScale` (for example, tightly cropping museum shelf labels out of frame).

### D. Closed Day-1 → Final-Lesson Classroom Loop
- **Day 1:** Watch the trailer in `Visual Only` (`V`) or `Words & Controls`, discuss the `60-Second Turn & Talk` dilemma (`Claim A` vs `Claim B`), and optionally click **`Preview the 6 Museum Objects`** to glimpse the locked/unsolved cabinet.
- **Final Lesson:** Replay the same 80–90s trailer immediately before the **Unexpected Museum Finale**. Every rapid Act II riddle now lands with recognition, turning curiosity ignition into synthesis.

---

## 3. Gen-2 Schema Reference (`data/unit_overtures_specs/<unit_id>.json`)

All Gen-2 fields are optional and 100% backwards-compatible with existing Gen-1 overtures:
- Beat-level:
  - `ttsText`: Optional phonetic/clean spoken variant while `text` remains the clean academic subtitle.
  - `pauseAfterSec`: Custom silence gap (`>= 0.04s`) after this beat’s voice clip before the next beat speaks.
  - `cutMode`: `'crossfade'` (default) | `'hard'` (`0.16s` crisp cut) | `'dip-black'` (brief black veil transition).
  - `compareImages`: 2-item array `[{ image, label?, objectPosition? }, { image, label?, objectPosition? }]` for split-screen diptych contrast.
  - `scoreDrop`: `true` to trigger the Act III Web Audio silence drop (`0.015` gain).
  - `scoreGain`: Explicit target score gain (`0..1`) for a beat (e.g. `0.14` gentle re-entry before the `0.34` final chord swell).
- End-dilemma-level:
  - `endDilemma.museumCta`: `{ unitId, label }` — renders a gold-accented **`Preview the 6 Museum Objects`** button that closes the trailer modal and opens `window.hhOpenMuseumCabinet(unitId)`.
