# Deep Research: Cognitive Variety & Non-Mathematical Escape-Room Design (HistoryStep)

> **Purpose:** Pair our pedagogical standard (`deep_research_ks3_gcse_history_escape_rooms.md`) and tactile mechanics library (`deep_research_escape_room_puzzle_mechanics.md`) with **cognitive domain variety** — so HistoryStep Escape Rooms rotate across *verbal, visual, audio, cartographic, narrative, and spatial* thinking rather than feeling like six mathematical/spatial puzzles in a row.

---

## 1. Why Even Great Spatial Puzzles Feel Repetitive

After removing disguised MCQs, the next trap in digital escape rooms is **spatial/mathematical monotony**: sliding blocks, tile rotation, mirror reflection, packing grids, coupled dials, and ciphers are all satisfying individually, *but* stacked six times in one game they ask the same left-brain geometry/logic muscles to do all the work — tiring pupils who thrive on **language, empathy, visual forensics, listening, or detective storytelling**.

Design lessons from landmark non-mathematical deduction games (*The Case of the Golden Idol*, *Return of the Obra Dinn*, *Unheard*, *Chants of Sennaar*, *The Roottrees Are Dead*) show how real variety keeps every kind of thinker hooked:

1. **Verbal & Semantic Forensics:** Players spot historical contradictions, anachronisms, or telling word choices inside an authentic document.
2. **Visual & Source Forensics:** Players audit real historical plates/drawings against rival claims — trusting primary observation over textbook myth.
3. **Environmental & Cartographic Alibis:** Players weigh real map locations against human stories (who avoided the contaminated pump? why did the brewery workers survive?).
4. **Audio & Acoustic Investigation (*Unheard* style):** Players listen to distinct eyewitness voices, tone, and clues to identify who spoke and what they witnessed (always paired with a collapsible transcript for silent classrooms and SEND access).
5. **Process & Material Reconstruction:** Players reconstruct real-world workflows (e.g., trench evacuation chains paired with surgical breakthroughs) from cause-and-effect evidence.
6. **Narrative Fill-in-the-Blank Deduction (*Golden Idol* style):** Players assemble primary exhibits into a complete causal case statement using an evidence word bank with plausible distractors — validated as a whole for a sudden *"click!"* moment.

---

## 2. The 6-Domain Cognitive Rotation Law

Every 5–6 room HistoryStep Escape Room MUST rotate across distinct cognitive domains:

| Domain | Example Mechanics | Primary Brain Skill |
| :--- | :--- | :--- |
| **1. Verbal / Archival** | Forgery redactor, anachronism strike-out, conflicting testimony audit | Reading closely & historical vocabulary |
| **2. Visual / Forensic** | Anatomy/plate audit, spot-the-tampering, shattered seal reconstruction | Close visual observation |
| **3. Cartographic / Alibi** | Interactive historical map + eyewitness slips + pin elimination | Spatial + human-behaviour synthesis |
| **4. Audio / Witness** | *Unheard*-style multi-voice identity matching + ambient guides | Active listening & inference |
| **5. Process / Workflow** | Station ordering + tool/breakthrough pairing | Chronology, causation & empathy |
| **6. Narrative / Case Board** | *Golden Idol* blank-filling, relational trees, corroboration matrices | Synthesis & argument building |
| **7. Spatial / Mechanical** | Rush Hour trench, mirror beam, packing crate, coupled shrine rings | Geometry & constraint solving |

**Hard Variety Rule:** Never put more than **2 spatial/mathematical/mechanical locks** in a 6-room Escape Room (except where explicitly themed around ancient architecture/excavation like KV62), and **never repeat the same cognitive domain back-to-back**.

---

## 3. Full-Screen Atmospheric Cinema & Per-Room Audio Guide Standard

To make rooms feel like stepping into history rather than opening a widget inside a box:

1. **Edge-to-Edge Full-Screen Canvas (`100vw`):** Escape Rooms strip outer margins/card frames inside `#arcade-main-viewport` so the scene fills the entire browser window cleanly on desktop, whiteboard, and iPad.
2. **Full-Bleed Photographic Opening & Finale:** The Cover, Opening Cinema, and Ending Reveal use full-viewport (`100%` width × `calc(100dvh - 102px)`) authentic commercial-cleared museum photography (`object-fit: cover`) with deep atmospheric scrims and subtle slow Ken Burns scale/pan (automatically paused in Easy Read `.hh-er-bda-mode` and `prefers-reduced-motion`).
3. **Per-Room British Studio Audio Guides (`15–22s`):** Every room carries a dedicated BBC Radio 4-style British Studio Historian clip (`<room>_room_1..6.mp3` hosted on R2) that sets the sensory scene and sparks imagination (*desert heat, lamp soot, carbolic mist, mud under the stretchers*). Every guide includes:
   - A 1-click **Listen / Stop Guide** control in the room panel.
   - An expandable **`Read audio script`** transcript (`<details>`) for deaf pupils, EAL learners, and silent classrooms.
   - Clean automatic stop on room switch, mute toggle, restart, or exit (`stop()` + host disconnect watcher).
   - **Zero Browser-TTS:** Studio Gemini British Historian voices only.

---

## 4. Applied Reference — *Quacks & Cures* (6 Rooms, 6 Non-Math Domains)

| Room | Era | Cognitive Domain | Authentic Interaction |
| :--- | :--- | :--- | :--- |
| **1. 1348 Apothecary’s Ledger** | Medieval | **Verbal / Anachronism** | Strike out 3 modern forgeries hiding inside real 1348 beliefs |
| **2. Vesalius vs. Galen Audit** | Renaissance | **Visual / Anatomical Forensics** | Reject 3 disproven Galen textbook claims using real 1543 & 1628 plates |
| **3. Broad Street Map (1854)** | Industrial | **Cartographic / Alibi** | Read John Snow’s real Soho map + 3 eyewitness slips, pull the guilty pump handle |
| **4. Voices from the Wards** | Victorian | **Audio / Witness (*Unheard*)** | Listen to 3 British Studio pioneer testimonies and match Nightingale, Lister & Pasteur |
| **5. 1917 RAMC Evacuation** | WWI | **Process / Breakthrough** | Sequence 4 front-to-rear stations & pair Thomas Splint, Blood Bank & Mobile X-Ray |
| **6. 1928–1948 Archive Board** | Modern | **Narrative (*Golden Idol*)** | Fill a 4-blank case statement from 3 exhibits + a 6-chip word bank (cooldown on wrong submit) |
