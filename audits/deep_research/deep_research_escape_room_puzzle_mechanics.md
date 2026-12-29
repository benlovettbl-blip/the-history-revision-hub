# Deep Research: Human Escape-Room Puzzle Mechanics & Game Design (HistoryStep)

> **Purpose:** Pair our existing pedagogical/accessibility standard (`deep_research_ks3_gcse_history_escape_rooms.md`) with real **human puzzle game design** — grounded in classic physical escape rooms, *The Room*, *Professor Layton*, and *Rusty Lake* — so every HistoryStep Escape Room creates genuine *"Aha!"* moments instead of disguised multiple-choice worksheets.

---

## 1. Why Pedagogy-Only Specs Drift into Worksheets

When an escape room is authored strictly around syllabus checklists (objectives, hint ladders, debriefs, MCQ verification), it optimizes for *answer checking*, not *puzzle solving*. That produces three fatal player-experience failures:

1. **Keyword Giveaways:** Three-option MCQs leak the answer via phrasing before the player even touches the visual artifact.
2. **Decorative Widgets:** Interactive panels sit alongside the question without actually holding information required to unlock the door.
3. **Zero Information Gap:** Nothing feels genuinely locked, hidden, misaligned, or encoded — so there is no satisfaction when it clicks open.

### The Real Human Puzzle Loop
Every satisfying escape-room puzzle completes four beats in order:
1. **Unmistakable Goal (2-Second Clarity):** Within two seconds of landing, the player sees *what is physically blocked or wrong* (a trapped staircase, a shattered seal, a dead sunbeam, an empty crate, misaligned rings, a locked cartouche) — zero paragraphs needed to start tinkering.
2. **Direct Physical/Visual Observation:** The evidence is bright, crisp, un-obscured, and directly manipulable on the board itself.
3. **Genuine Mental Leap ("Aha!"):** Solving requires spatial planning, visual continuity, reflection geometry, packing constraints, coupled state reasoning, or symbol cross-referencing — impossible to guess from phrasing alone.
4. **Immediate Cause-and-Effect Unlock:** Every tap, drag, or turn produces instant feedback (blocks slide, mirrors bend a glowing beam, seams vanish, rings lock emerald), culminating in an authentic museum photograph payoff.

---

## 2. The 18-Mechanic Human Escape-Room Puzzle Library

Across *The Room*, *Professor Layton*, *Rusty Lake*, and top physical escape rooms, satisfying puzzles fall into **five families (18 archetypes)**:

### Family A — Spatial & Physical Movement
1. **Sliding-Block Clearance ("Rush Hour"):** Slide slabs/crates along their axis on a grid to clear a trapped target piece to an exit gate.
2. **Path / Tile Rotation:** Rotate square tiles `90°` to complete a continuous route, canal, railway, or telegraph line from Start to Goal.
3. **Mirror & Light-Beam Reflection:** Rotate angled mirrors (`/` vs `\`) to bounce sunlight or lantern light around corners onto a hidden target.
4. **Spatial Packing-Fit (Tangram / Crate):** Rotate (`90°`) and pack awkwardly shaped artefacts into a tight grid with zero overlap and slot constraints (e.g., fragile corner cushions).

### Family B — Reconstruction & Visual Forensics
5. **Shattered Artefact / Torn Document Reassembly:** Rotate or swap fractured pieces of a real seal, map, or letter back into alignment (using clear perimeter/frame cues so corner pieces are always solvable).
6. **Transparent Stencil / Overlay Alignment:** Slide a perforated decoder card or architectural tracing over a real primary source so apertures frame a hidden code.
7. **Spot-the-Tampering (Side-by-Side Forensics):** Compare two sharp, full-size archival sources to flag genuine visual anomalies (forgeries, altered maps, broken seals).
8. **True Magnifier Detail Hunt:** Inspect one bright, full-resolution museum plate to locate physical details actually visible in that exact image (never dark mystery thumbnails).

### Family C — Mechanical Locks & Tumblers
9. **Concentric Rotating Rings (Stone Disc / Shrine Dial):** Spin 2–3 nested rings (often coupled so turning one moves its neighbour) until compass marks or heraldry align across a sightline.
10. **Cryptex / Tumbler Combination Lock:** Dial 3–5 symbol or number wheels to a code deduced strictly from room evidence.
11. **Interlocking Bolts / Coupled Switches:** Flip latches where toggling one affects neighbours (*Lights Out* logic), requiring a real planned sequence to unbolt a chest.

### Family D — Logic, Balance & Deduction
12. **Two-Pan Balance Scale:** Place artefacts and period weights on left/right pans to deduce a hidden weight or balance a counterweighted lock.
13. **Deductive Grid (Einstein / "Who Went Where"):** Place 4 objects/people into 4 slots by combining 3–4 concise historical constraints.
14. **Elimination / Cross-Reference Matrix:** Filter suspects, routes, or artefacts against authentic primary-source traits until only one survives.
15. **Visual Cause-and-Effect Bench:** Order physical steps where wrong actions visibly show the real-world consequence (e.g., lifting a relic un-photographed loses its record card).

### Family E — Codes, Ciphers & Sound
16. **Comparative Symbol Cipher (Rosetta Method):** Deduce unknown signs by cross-referencing 3 known words/names that share glyphs, then enter the decoded result.
17. **Archive / Book Code:** Look up real catalogue numbers (e.g., Carter's object cards `#91`, `#207`, `#256a`) in an authentic index to derive a lock code.
18. **Rhythm / Signal Sequence Lock:** Observe or hear a Morse, drum, or lantern pattern and replay it accurately to open a lock.

---

## 3. Core Engineering Rules for HistoryStep Escape Rooms

1. **Zero Disguised-MCQ Law:** Never use 3- or 4-option multiple-choice trivia questions as the lock inside an Escape Room. Quizzes belong in Quick Recall / Quiz Arena; Escape Rooms hold tactile locks.
2. **Variety Law (`>= 4` Distinct Mechanics):** Every multi-room Escape Room must use at least 4 distinct mechanics from the 18-mechanic library (and never repeat the same mechanic back-to-back).
3. **2-Second Clarity & Multi-Modal Controls:** Every spatial puzzle supports **both** pointer/touch manipulation AND simple button/tap fallbacks so pupils on Chromebooks, iPads, mice, or keyboards never fight finicky hitboxes.
4. **Instant Experimentation vs. Lock Cooldowns:** Never put a `5–10s` cooldown on dragging a block, turning a tile, rotating a mirror, placing a crate piece, or spinning a ring. Reserve `createDiagnosticCooldown()` strictly for **final combination/verdict submissions** (like Room 6's Cartouche Cryptex) so experimentation stays joyful while blind spamming on password locks is still prevented.
5. **100% Authentic Archive + Clean Mechanical Boards:** Zero AI images and zero coder-drawn cartoon illustrations of people, animals, or scenes. Build mechanical puzzle boards with crisp CSS/HTML styling and reveal verified commercial-cleared museum photographs as physical pieces and unlock payoffs.
6. **Non-Punitive 3-Tier Scaffolding:** Keep the collapsed `Need a clue?` drawer on every room with progressive heuristic nudges and a Tier 3 `Guided Solve` bypass so younger KS2 pupils never deadlock.

---

## 4. Reference Blueprint — Tutankhamun KV62 (6 Rooms, 6 Mechanics, 0 MCQs)

| Room | Historical Moment | Puzzle Mechanic | Player Action | Unlock Payoff |
| :--- | :--- | :--- | :--- | :--- |
| **1. The Buried Staircase** | 4 Nov 1922 — Clearing huts & limestone rubble | **#1 Sliding-Block ("Rush Hour")** | Slide 6 stone slabs on a 5×5 dig grid to free **Step 1** out the right gate | Valley of the Kings cliffs photo + Hussein Abdel Rassoul note |
| **2. The Broken Necropolis Seal** | 25 Nov 1922 — Checking stamped doorway seals | **#5 Shattered 3×3 Tile Rotation** | Rotate 8 fractured pieces of the Anubis plate (bordered edges + fixed centre) into alignment | Intact Anubis guardian plate (seams vanish) |
| **3. First Light in the Antechamber** | 26 Nov 1922 — Bouncing sun down the corridor | **#3 Mirror & Sunlight Beam** | Rotate 5 brass mirrors on a 5×4 KV62 plan to bounce valley sunlight onto the sealed Burial Door | Golden Throne & Painted Chariot Chest plates |
| **4. The Cairo Conservation Crate** | 1923 — Tomb 15 Lab packing | **#4 Spatial Packing-Fit (4×4)** | Rotate & pack 5 shaped KV62 finds into a 4×4 crate with the fragile floral collar on the `★` cushion slot | Harry Burton 1923 shrine-opening photograph |
| **5. The Four Nested Shrines** | 1923–24 — Ancient carpenter marks | **#9 Coupled Concentric Dials** | Align 3 coupled gilded shrine rings (`N` marks) onto the 12 o'clock golden sightline | Gilded wooden mummy coffin photograph |
| **6. The Royal Cartouche Cryptex** | Oct 1925 — Reading the king's name | **#16 Symbol Cipher + #10 Cryptex** | Cross-reference *Amun-hotep*, *Ankh-es-en-amun*, and *Tut-ankh-aten* to dial `TUT–ANKH–AMUN` | 11 kg Solid Gold Death Mask + 4-step Field Report |
