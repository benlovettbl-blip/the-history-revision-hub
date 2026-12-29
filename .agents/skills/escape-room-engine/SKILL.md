---
name: History Escape Room Engine
description: Official v4 evidence-grounded pedagogical, ethical, accessibility, audio, visual-source puzzle, self-debrief, and branding standard for all History Escape Rooms across KS2, KS3, and GCSE on HistoryStep.
---

# HistoryStep — Official History Escape Room Engine (`SKILL.md` v4 Gold Standard)

Use this standard whenever authoring, upgrading, or auditing any **History Escape Room** or **Showcase Simulation** (`src/interactive_labs/*_escape.js`, `domesday_stubitone.js`, `ww2_homefront.js`, `elizabeth_mary_escape.js`, `american_west_gold_rush.js`, `ks2_*_lab.js`, and all future unit Escape Rooms).

> **Research Basis:** Grounded in [deep_research_ks3_gcse_history_escape_rooms.md](file:///c:/Projects/historystep/audits/deep_research/deep_research_ks3_gcse_history_escape_rooms.md), [deep_research_escape_room_puzzle_mechanics.md](file:///c:/Projects/historystep/audits/deep_research/deep_research_escape_room_puzzle_mechanics.md), and [deep_research_escape_room_cognitive_variety.md](file:///c:/Projects/historystep/audits/deep_research/deep_research_escape_room_cognitive_variety.md) (López-Pernas 2024; Buchner, Rüter & Kerres 2022; Veldkamp et al. 2020/2022; Mayer Coherence Principle; Wineburg 1991/2001/2021; Counsell 2011; Ofsted 2021/2023; BDA Style Guide 2023; Historical Association TEACH 2007; IHRA/USHMM/UCL Holocaust Education).

---

## 1. Evidence Anchor & Post-Instruction Deployment Law
1. **Strictly Post-Instruction Consolidation & Retrieval:** Never deploy an escape room cold to teach brand-new historical concepts (`Buchner et al. 2022`: instruction-first outperforms problem-solving-first on retention, $d = 0.56$, with lower intrinsic/extraneous cognitive load). Nest rooms inside canonical lessons (`src/interactive_labs/lab_registry.js`) as consolidation, application, or revision sprints *after* explicit teaching.
2. **Mayer’s Coherence Principle (Zero Seductive Details):** Every visual asset, clue, sound, and narrative beat must directly serve the target historical concept. Ban decorative cartoon villains, irrelevant trivia, distracting particle clutter in reading views, and bloated backstory prose.
3. **Two Operational Deployment Modes:**
   - **Mode A — Solo Homework / Revision Sprint (15–30 mins):** 3–4 sequential stages (`3.5–5` mins/stage = `12–20` mins play), onboarding `<= 90s` (`<= 80w`), reading budget `400–650` words total, mandatory `2.5–3` min automated self-debrief.
   - **Mode B — Classroom Lesson (45–50 mins, Solo or Pairs):** 5-min teacher activation -> `22–28` mins play across 4–5 stages (`650–900` words total) -> `2` min automated self-debrief + `10` min teacher-led plenary targeting the highest-hint lock.

---

## 2. Hard Ethical Suitability Matrix & Distanced Disciplinary Agent Rule (Auto-Fail Gate)
Every History Escape Room must pass this ethical screen **before** any code or script is written. Any resource violating Tier 1 fails automatically regardless of polish elsewhere:

| Ethical Tier | Historical Topics | Verdict | Mandatory Role Framing & Guardrails |
| :--- | :--- | :--- | :--- |
| **Tier 1: Prohibited (Hard Red Line)** | The Holocaust and other genocides; transatlantic chattel slavery and the Middle Passage; sexual violence; living-memory sectarian or community trauma. | **DO NOT USE AN ESCAPE ROOM.** | `the_shoah` and slavery-horror lessons have **0** escape rooms. Teach via disciplined, teacher-led primary enquiry, survivor testimony, and pre-atrocity community history. |
| **Tier 2: High-Sensitivity / Conditional** | Warfare and Home Front (WWI/WWII, Blitz, Cold War crises); Tudor/Stuart religious conflict & executions; industrial child labour & workhouses; imperial governance & anti-colonial resistance; civil rights struggles. | **PERMITTED ONLY WITH EXTERNAL AGENT FRAMING.** | **Ban first-person victim or perpetrator avatars** and ban "escape captivity/execution/death" win-states. Frame the pupil strictly as a **distanced disciplinary agent** (*Privy Council Archival Investigator*, *Parliamentary Inquiry Clerk*, *Museum Curator*, *War Office Cartographer*, *Journal Fact-Checker*). Maintain a sober tone; ban celebratory confetti or arcade fanfare on sensitive topics. |
| **Tier 3: Standard Historical Enquiry** | Medieval governance & Domesday/Magna Carta; Medicine & Public Health; Elizabethan court politics & diplomacy; Diplomatic crises; Constitutional reform & Suffrage. | **HIGHLY SUITABLE.** | Frame the pupil as an Archivist, Investigative Historian, Diplomatic Analyst, or Forensic Curator working to an institutional deadline. Incorporate multiple historical perspectives. |

---

## 3. History-Specific Puzzle Typology (7 High-Transfer Mechanics vs. Banned Gimmicks)
Gameplay must execute genuine disciplinary thinking—never trivia recall dressed in padlock graphics.

### Permitted High-Transfer Mechanics
1. **Provenance Metadata Triage ("Source Authentication Desk"):** Inspect attribution headers (author, date, audience, censorship) to diagnose both what a source is *limited* for and what its provenance makes it *highly useful* for (curing the *"Biased = Useless"* AO3 trap).
2. **Split-Pane Corroboration Matrix:** Compare 2–3 short primary extracts side by side to isolate the exact corroborated claim or point of contradiction.
3. **Anachronism & Forgery Redactor:** Audit a plausible period document and flag embedded anachronisms (uninvented technology, later statutes, out-of-period terms) using substantive knowledge.
4. **Causal-Chain Dependency Builder:** Link 4–5 historical events into a valid causal sequence (underlying condition -> catalyst -> immediate trigger -> consequence).
5. **Continuity vs. Change Turning-Point Sorter:** Classify short evidence cards across a period slider as *Continuity*, *Gradual Shift*, or *Major Turning Point*.
6. **Spatial / Cartographic Deduction Layer:** Toggle historical map overlays (e.g., 1854 Soho cholera pumps, Domesday manors, trench sectors) cross-referenced with primary letters.
7. **Historiographical Dispute Decoder (GCSE AO4):** Compare two contrasting historians' extracts and match each to their core argument and why they differ (evidence base, timeframe, or analytical focus), maintaining a clear boundary between AO3 contemporary sources and AO4 interpretations.

### Anti-Brute-Force Input & Cooldown Standard (`escape_room_brand.js`)
- **Ban Brittle Free-Text String-Match Locks:** Never use exact-match `<input type="text">` password boxes where minor typos (`Treaty of Versaille`, `Lloyd George` vs `David Lloyd George`) block progression. Use structured selectors, multi-drop matrices, clickable text highlights, or normalised token banks.
- **Compound Verifiable Inputs + Diagnostic Cooldown:** Require compound answers (e.g., claim + corroborating source) and trigger a `5–10s` calm diagnostic cooldown (`createDiagnosticCooldown` + `renderDiagnosticCooldownHTML`) with targeted historical micro-feedback on wrong submissions so pupils cannot spam clicks.

### 3B. Human Puzzle Mechanics Library (18 Tactile Archetypes & Zero Disguised-MCQ Law)
Grounded in [deep_research_escape_room_puzzle_mechanics.md](file:///c:/Projects/historystep/audits/deep_research/deep_research_escape_room_puzzle_mechanics.md) (*The Room*, *Professor Layton*, *Rusty Lake*, and physical escape rooms):
- **Zero Disguised-MCQ Law:** Never use 3- or 4-option multiple-choice trivia questions as an Escape Room lock. Every lock must contain a real **information gap** solved through direct observation, spatial manipulation, or cross-referenced evidence.
- **Variety Law (`>= 4` Distinct Mechanics):** Combine distinct archetypes across 5 families — *Spatial & Physical Movement* (sliding-block clearance, path rotation, mirror beam reflection, packing-fit crates), *Reconstruction & Visual Forensics* (shattered-tile reassembly, stencil overlay, side-by-side tampering, true detail magnifier), *Mechanical Locks & Tumblers* (coupled concentric rings, cryptex wheels, interlocking bolts), *Logic & Deduction* (balance scale, deductive grid, elimination matrix, cause-and-effect bench), and *Codes & Signal* (comparative Rosetta symbol cipher, archive/book code, rhythm replay). Never repeat the same mechanic back-to-back.
- **Instant Experimentation vs. Lock Cooldowns:** Never throttle dragging blocks, turning tiles, rotating mirrors, placing crate pieces, or spinning rings. Reserve `createDiagnosticCooldown()` strictly for **final combination or verdict submissions** (e.g. a cryptex dial check).
- **2-Second Clarity & Multi-Modal Controls:** Pair touch/pointer drag with clear tap/button fallbacks so every puzzle plays cleanly on desktops, Chromebooks, and iPads.
- **6-Domain Cognitive Rotation Law:** Grounded in [deep_research_escape_room_cognitive_variety.md](file:///c:/Projects/historystep/audits/deep_research/deep_research_escape_room_cognitive_variety.md) (*Golden Idol*, *Obra Dinn*, *Unheard*): cap spatial/mathematical locks at **`<= 2` per 6-room escape** (outside explicitly architectural/excavation themes) and rotate across *Verbal/Forgery Redaction*, *Visual Forensics*, *Cartographic/Alibi Deduction*, *Audio Witness Identification*, *Process/Breakthrough Reconstruction*, and *Narrative Case Boards*. Never repeat the same domain back-to-back.
- **Full-Screen Atmospheric Cinema & Per-Room Audio Guides:** Strip outer margins so active Escape Rooms run **edge-to-edge full-screen (`100vw`)**. Use full-bleed photographic opening and finale screens (gentle Ken Burns drift paused in Easy Read and reduced-motion) plus a dedicated **15–22s British Studio per-room audio guide** (`<details>` transcript included for silent classrooms/SEND, auto-stopped on switch/mute/exit).

---

## 4. Non-Punitive 3-Tier Solo Scaffolding & Emotionally Safe Pacing
**Retirement of v3 Suspicion/Penalty Meters:** The v3 `+10%` suspicion/alert penalty system and score-deducting hint meters are **retired**. Penalties deter struggling learners from using scaffolds and impair working memory.

1. **Three-Tier Non-Punitive NPC Hint Ladder (`createThreeTierHintController` + `renderThreeTierHintPanelHTML`):**
   - **Tier 1 — Heuristic Nudge:** Unlocks after `~45s` on stage or `1` wrong attempt. Delivered by an in-universe helper NPC (e.g., *Senior Archivist*). Directs attention to the exact Wineburg move (check date/author/map) without giving away the answer.
   - **Tier 2 — Worked Micro-Example:** Unlocks after a further `~45s` wait or `2` wrong attempts. Models reasoning on a parallel detail or narrows the evidence pool.
   - **Tier 3 — Guided Unlock Bypass:** Unlocks after `3` wrong attempts or extended stall. Walks the pupil through the full 2-step historical reasoning chain and lets them click a verification action (`data-hh-guided-unlock`) so no pupil ever deadlocks.
   - **Zero Penalties & Debrief Telemetry:** Hint tiers never deduct time or points; `getTelemetrySummary()` logs `independent`, `nudge`, `modelled`, or `guided` completion modes for the post-escape debrief.
2. **Emotionally Safe Soft Pacing Timer (`createSoftPacingTimer` + `renderSoftPacingClockHTML`):**
   - Use a neutral count-up elapsed clock or hideable target-window pill (`Target: 20 mins`) — **never** a flashing red countdown.
   - Provide a 1-click **Hide Timer / Extra Time** toggle on the toolbar (`renderEscapeA11yToolbarHTML`).
   - **Graceful Timeout Transition:** Never hard-reset a pupil to Stage 1 when a timer finishes. Smoothly seal the dossier and route the pupil straight into the Automated Self-Debrief.

---

## 5. KS3 vs. GCSE Differentiation (`stageMode: 'ks3' | 'gcse'`) & Exam Transfer
Any escape room shared across Key Stages (such as `elizabeth_mary_escape.js` mounted on both KS3 `monarchy_religion_power` and GCSE `eee`) MUST accept and adapt to `stageMode: 'ks3' | 'gcse'`:

| Design Dimension | KS3 (`stageMode: 'ks3'`, Ages 11–14) | GCSE (`stageMode: 'gcse'`, Ages 14–16) |
| :--- | :--- | :--- |
| **Pedagogical Goal** | Schema-building, "sense of period," chronological big stories, core + hinterland curiosity. | Invisible structural rehearsal of Ofqual AOs: **AO1** (35%), **AO2** (35%), **AO3** (15%), **AO4** (15%), **+5% SPaG** terminology. |
| **Stage Count & Complexity** | 3–4 stages; 1–2 variables per lock. | 4–5 interconnected stages; 2–3 variables per lock. |
| **Reading Cap per Source Card** | `80–120` words max; modernised punctuation + inline glossary tooltips. | `120–180` words (authentic GCSE extract length); clean AO3 provenance headers. |
| **Debrief Transfer** | Plain *"How Historians Know"* mapping (zero exam jargon) + structured `rank_justify` Cold Transfer check. | Explicit `AO1–AO4` lock mapping in Step 2 + typed 2-sentence Cold Transfer micro-judgement with optional sentence starters. |

---

## 6. Mandatory 2–3 Minute Automated Post-Escape Self-Debrief
**Ban the Naked Victory Screen:** Never end an escape room on a confetti badge or bare completion code. Every escape room finale MUST conclude with the 4-step **"Filing the Historian’s Report"** self-debrief (`renderAutomatedSelfDebriefHTML` + `bindAutomatedSelfDebrief`):
1. **Step 1 — Mastery Profile (0:00–0:30):** Calm visual strip showing stages solved independently vs. with Tier 1–3 scaffolding, 1 affirmed strength, and 1 flagged misconception from the attempt log (zero speed leaderboards or letter grades).
2. **Step 2 — "Evidence Locker" Replay + Beyond-the-Room Nuance (0:30–1:15):** Translates each solved lock out of game fiction into explicit Substantive + Disciplinary knowledge (and AO tag in `gcse` mode), plus one `~30`-word **Beyond the Room** nuance showing real historical complexity.
3. **Step 3 — Cold-Transfer Micro-Retrieval + Model Comparison (1:15–2:15):** One un-gamified retrieval prompt outside the fiction (`rank_justify` for KS3, 2-sentence typed response for GCSE). Submitting reveals a **Model Historian’s Response** and 2 colour-coded self-check prompts.
4. **Step 4 — Portable Case File Revision Card (2:15–2:45):** One-click **Copy** and **Print** Revision Card listing 3–5 verified core facts/dates, 1 disciplinary rule, the pupil’s Step 3 transfer response, and `renderWorkbookCodeCardHTML` for planner/Teams/Google Classroom verification.

---

## 7. SEND / BDA (2023) Accessibility, Unified Branding, Cinema, Loupe & Readability
1. **Native Accessibility Toolbar (`renderEscapeA11yToolbarHTML` + `bindEscapeA11yDelegation`):**
   - **Easy Read (`.hh-er-bda-mode`):** Pupil-friendly toggle (never display `"SEN"` on pupil controls). Applies BDA (2023) typography: low-glare cream surface (`#fdfbf4`), dark slate text (`#1e293b`), clean sans-serif (`>= 16px`), `1.58` line-height, ragged-right left alignment, and suppresses `.hh-er-cinema-embers` and backdrop drift.
   - **Line Focus (`.hh-er-line-focus`):** ADHD reading focus highlight across active paragraphs/cards.
   - **Hide Timer / Extra Time:** Removes clock pressure cleanly.
2. **Live Selectable HTML Sources + Read Aloud + Glossary:** Never trap primary-source text inside parchment PNG/JPEG images. Render every primary source as live HTML paired with `renderSourceReadAloudButtonHTML` (`speakEscapeSourceText` with Studio MP3 or `en-GB` `speechSynthesis` fallback) and `renderGlossaryTermHTML` inline tap/hover definitions for archaic/Tier-3 terms.
3. **Unified Hub Branding & Clean `100vh` Cover (`escape_room_brand.js` / `.css`):**
   - Import and render `renderEscapeBrandBarHTML({ eraTag, locksCracked, totalLocks, extraBadge, timerHTML, a11yControlsHTML })` and `renderEscapeCoverSealHTML('HISTORYSTEP • OFFICIAL ESCAPE ROOM')`.
   - Keep covers inside one `100vh` viewport: ONE museum-grade archival plate (`object-fit: contain`), crisp title + 2-sentence plain-English hook, two CTAs (`WATCH VOICED CINEMATIC OPENING` + `Skip Opening Credits → Act 1`), and bottom Escape Trail Strip.
   - **100% Institutional Neutrality:** Zero school names or legacy domains (`node scripts/verify_sanitization.cjs` = 0).
4. **Full-Bleed Voiced Archive Cinema (`renderAtmosphericCinemaHTML` + `createEscapeCinemaVoicePlayer`):** Support voiced 2–4 scene openings and 2–3 scene historical endings before launching the Automated Self-Debrief; call `stopAllEscapeCinemaVoices()` / `stopEscapeReadAloud()` cleanly on exit.
5. **Task Clarity, `2.4×` Loupe & Grounded Case File:** Use `renderTaskDirectiveBannerHTML`, `renderArchivalLoupeFrameHTML` + `bindArchivalLoupeDelegation`, and `renderHistoricalCaseFileHTML` (real historical records only, zero arbitrary trinkets).
6. **Full-Screen Ergonomics:** `.is-fullscreen` applies `position: fixed !important; inset: 0 !important; z-index: 99995; width: 100vw !important; height: 100vh; height: 100dvh !important; overflow-y: auto; display: flex; flex-direction: column;` with native `requestFullscreen()`/`exitFullscreen()`.
7. **Clean Commercial Workbook Back Covers:** Keep printed Pupil Workbook outside back covers focused strictly on academic attainment and Hub QR links—do not print Escape Room code ledgers on commercial workbook covers.
8. **Mandatory Plain-English Readability Law:**
   - **KS2 (Ages 7–11):** Avg `11–15` words/sentence (hard cap `<= 22w`).
   - **KS3 (Ages 11–14):** Avg `14–18` words/sentence (hard cap `<= 25w`).
   - **GCSE (Ages 14–16):** Avg `16–20` words/sentence (hard cap `<= 28w`; zero dense run-on clauses).
   - Introduce every Tier-3 historical term in plain English on first mention; use everyday English for roles and tools (*magnifying glass*, *reports*, *drawings*).
9. **100% Authentic Archive & Zero Drawn Scene SVGs Law:**
   - **Permitted:** Commercial-cleared museum/archival photographs, paintings, manuscripts, patents, and genuine Natural Earth `d3-geo` cartographic maps — paired with crisp HTML/CSS interactive overlays (numbered hotspots, magnifier lenses, candlelight spotlight masks, comparison plates, and curatorial specimen cards).
   - **Unconditionally Banned:** Both AI-generated historical imagery (Nano Banana, etc.) **and** hand-coded inline `<svg>` drawings of historical buildings, landscapes, animals, tombs, tools, furniture, or clothing.

---

## 8. The 10-Point Quality Audit Rubric (20 pts Max) & Nine Banned Anti-Patterns
Score every room before deployment (`0` = Fails, `1` = Partial, `2` = Gold Standard). **Thresholds:** `17–20` = Ready; `13–16` = Revision Required; `<= 12` = Redesign Required. **Zero on Criterion 8 = Automatic Disqualification.**

| # | Audit Criterion | 0 — Fails Standard | 1 — Partial / Needs Revision | 2 — Meets Gold Standard |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Post-Instruction Alignment** | Deployed cold to teach new concepts. | Matches topic, assumes un-taught hinterland. | Explicitly post-instruction consolidation/retrieval tied to KS3 schemas or GCSE AO1–AO4. |
| 2 | **Disciplinary Mechanics** | Trivia MCQs in padlocks, maths locks, word searches, pixel hunts. | Mixes 1–2 source puzzles with generic ciphers/rote locks. | Every stage requires authentic sourcing, corroboration, contextualisation, causation, change/continuity, or interpretation analysis. |
| 3 | **Coherence & Load Control** | Heavy decorative animations, long irrelevant prose, visual clutter. | Minor narrative filler or Chromebook scroll clutter. | Strict Mayer Coherence: zero seductive details, clean single/split-pane layout, every asset carries historical meaning. |
| 4 | **Anti-Brute-Force & Input Reliability** | Guessable 1-digit/MCQ locks or brittle exact-match free-text boxes. | Structured inputs, but rapid blind clicking still works. | Compound verifiable inputs + `5–10s` diagnostic cooldown + targeted historical micro-feedback. |
| 5 | **3-Tier Non-Punitive Scaffolding** | No hints, hard caps causing deadlock, or hint penalties. | Pre-authored hints jump to answer or penalise score/time. | Wait-gated 3-tier NPC ladder (Heuristic Nudge -> Worked Micro-Example -> Guided Unlock Bypass), zero penalties. |
| 6 | **SEND & Literacy Accessibility** | Source text baked into parchment PNGs; tiny justified fonts; no TTS/glossary. | Readable HTML, lacks Read Aloud, contrast toggle, or glossary. | Full BDA (2023) Easy Read mode, live HTML + 1-click Read Aloud, inline glossary tooltips, ADHD Line Focus & progress tracker. |
| 7 | **Emotionally Safe Pacing** | Flashing red countdown + time deductions + hard Stage 1 reset. | Countdown without penalties, cannot be hidden/extended. | Neutral count-up / hideable target clock, 1-click `Hide Timer / Extra Time`, graceful debrief transition on timeout. |
| 8 | **Historical Ethics & Agency (Auto-Fail)** | Gamifies genocide/Holocaust/slavery; first-person victim/perpetrator roles. | Respectful tone, but awkward first-person role-play or single perspective. | Respects Tier 1–3 boundaries; distanced investigator/archivist/curator role; multi-perspective dignity. |
| 9 | **KS3/GCSE Calibration & Transfer** | Reading load or cognitive demand mismatches age group. | Age-appropriate reading, misses AO3 utility or blurs AO3/AO4. | Calibrated reading caps (`80–120w` KS3; `120–180w` GCSE), `3–5` stages, invisible rehearsal of schemas or AO1–AO4. |
| 10 | **Automated Post-Escape Debrief** | Ends on a bare victory/timer screen with no reflection. | Static summary paragraph only, no active retrieval. | Full 4-step `2–3` min Self-Debrief: Mastery Profile, Evidence Locker + Beyond-the-Room, Cold Transfer + Model Check, Portable Case File Card. |

### Nine Red-Flag Anti-Patterns (Unconditionally Banned)
1. **First-Person Atrocity or Captivity Role-Play** ("Escape the Ghetto/Camp/Slave Ship" or perpetrator avatars).
2. **Text-Trapped-in-Parchment Images** (flattening primary text into JPEGs/PNGs that break TTS and dyslexia tools).
3. **Time-Deduction Hint Penalties and Hard-Reset Game Overs** (subtracting seconds or wiping back to Stage 1).
4. **Disconnected Ciphers, Maths Locks, and Pixel Hunts** (Caesar shifts, date arithmetic, hidden-object hunts).
5. **Cold Pre-Instruction Deployment** (introducing an untaught topic via solo escape room).
6. **Brittle Free-Text String-Match Padlocks** (rejecting valid spellings/aliases on exact string checks).
7. **"Biased = Useless" Source Traps** (rewarding dismissal of primary sources merely for bias without provenance utility).
8. **The Naked Victory Screen** (ending on confetti/timer without the 2–3 minute automated self-debrief).
9. **Coder-Drawn Scene SVGs or AI-Generated Historical Scenes** (inline `<svg>` illustrations of buildings, people, animals, landscapes, or artefacts, or any AI-generated historical imagery — use only authentic archival photographs/sources and genuine Natural Earth geographic maps).
10. **Disguised Multiple-Choice Worksheets** (3- or 4-option trivia questions dressed up as room locks with giveaway wording instead of genuine tactile/deductive puzzle mechanics).
