# Deep Research Report: Museum Audio Curator Pedagogy & Age-Tiered Close-Looking Tours

**Platform:** HistoryStep — The History Revision Hub  
**Date:** December 2026  
**Scope:** Designing research-grounded audio-visual object tours ("Curator Close-Looks") across Key Stage 2 (ages 7–11), Key Stage 3 (ages 11–14), GCSE (ages 14–16), and Solemn Archival Witnesses (`tone: 'solemn'`), alongside a dual-use 32-unit Spotlight rollout.

---

## Executive Decision: Does It Have to Be 60 Seconds?

**No — a rigid 60-second ceiling for every age group is pedagogically arbitrary and counterproductive.**

Museum visitor studies, cognitive multimedia research, and inclusive eye-tracking studies show that attention and comprehension depend on **cognitive load**, **visual-verbal synchronization**, and **age-calibrated pacing**, not a uniform stopwatch target:

| Tier / Tone | Recommended Duration | Word Budget (~130–145 wpm) | Pedagogical Focus |
| :--- | :--- | :--- | :--- |
| **KS2 (Ages 7–11)** | **30–45 seconds** | **65–95 words** | Sensory mystery, single-detail "spot this first" hook, concrete human story, tangible scale/material comparison. |
| **KS3 (Ages 11–14)** | **45–65 seconds** | **100–145 words** | Detective close-looking, hidden clue/contradiction, turning point or power/perspective shift. |
| **GCSE (Ages 14–16)** | **60–85 seconds** | **130–185 words** | Curator-historian micro-seminar: physical provenance + historical mechanism + historiographical or exam-relevant significance without exam-rubric clutter. |
| **Solemn Witness (`tone: 'solemn'`)** | **40–60 seconds** (with **2–3s deliberate silence pauses**) | **75–115 words** | Quiet moral mediation anchored in one concrete human detail and verified historical fact; zero gamification, zero dramatised sound effects, zero vague moralising. |

Why replace the working tab label `▶ 60s Story`?
1. Pupils should never encounter an "under construction" placeholder tab.
2. When the audio tour engine ships, the tab should reflect the real curated experience — e.g., **`▶ Audio Close-Look`** or **`▶ Curator Tour`** — with duration tailored per tier (`40s`–`80s`) rather than forcing a young pupil to sit through padded seconds or cutting off a complex GCSE artefact prematurely.

---

## 1. Evidence Base: Museum Visitor Timing & Youth Engagement

### Beverly Serrell (*Paying Attention*) & Dwell-Time Reality
Across empirical exhibition studies (Serrell, *Paying Attention: Visitors and Museum Exhibitions*), average spontaneous stop-and-look dwell time in museum galleries sits well under a minute, and **non-linear audio guides frequently fail young visitors when they read general background essays instead of guiding the eye**.
- Smithsonian and Cooper Hewitt museum interpretation frameworks emphasise **active looking first** ("Look here before I explain") rather than treating audio as a mini-lecture played next to a static picture.
- British Museum and Tate digital interpretation teams converge around **60–90 seconds (~130–200 spoken words at a calm 130–150 wpm conversational pace)** as an upper ceiling for adult/older-teen single-object stops to prevent audio fatigue.
- For **children aged 7–11 (KS2)**, youth UX and informal learning evaluations consistently show disengagement accelerating past **30–45 seconds** of passive listening unless the narration directs a physical or visual action (zooming in, hunting an inscription, comparing sizes).

### Slow Looking & Guided-Looking Eye-Tracking Research (Harvard Project Zero)
Harvard Project Zero’s *Artful Thinking* and museum Slow Looking protocols (*See / Think / Wonder*), together with mobile eye-tracking studies on inclusive "guided looking", demonstrate why pairing **gentle camera pan-and-zoom beats** with **verbal gaze choreography** outperforms talking heads or full-frame static slides:
1. Novices do not know *where* to look on a busy manuscript, coin, or poster; panning onto the exact detail while naming it (`"Look at the bottom-right corner..."`) synchronises visual attention with working memory.
2. Leaving brief visual breathing room after a pan finishes lets pupils actually notice texture, wear, scratches, or handwriting before the next historical claim lands.

---

## 2. Cognitive Theory of Multimedia Learning (Richard E. Mayer)

Richard Mayer’s multimedia design principles provide three strict production rules for HistoryStep’s Curator Close-Looks:

1. **Modality Principle:** Pupils learn significantly better from **images + spoken narration** than from **images + printed on-screen paragraphs**. Visual channels should hold the zoomed archival plate; the auditory channel should carry the curator’s voice.
2. **Redundancy Principle (Critical Anti-Pattern):**
   - **NEVER read the Wall Label aloud verbatim.** If a pupil hears the exact text already sitting in the right-hand card, visual reading and auditory listening collide and create extraneous cognitive load.
   - **NEVER burn full karaoke/verbatim subtitle walls directly over the zoomed artefact** during active visual pans (keep accessible transcripts cleanly collapsible or toggled outside the plate).
3. **Voice & Personalisation Principles:** Human-cadence British conversational phrasing (*"Notice the nick along the rim..."*, *"Turn your eyes to the faint stamp..."*) outperforms stiff documentary broadcaster prose or textbook summaries.
4. **Segmenting Principle:** Break each tour into **4 crisp visual-narrative beats** rather than one undifferentiated monologue, matching smooth Ken Burns / CSS transform camera keyframes in `source_tour_engine.js`.

---

## 3. Sensitive History & Solemn Testimony Guidelines (`tone: 'solemn'`)

Following published pedagogical standards from the **United States Holocaust Memorial Museum (USHMM)**, the **UCL Centre for Holocaust Education**, and the **International Holocaust Remembrance Alliance (IHRA)**:
- **Never gamify, roleplay, or "hook" with suspense/thriller tricks:** Ban mystery riddles, "spot the horror" prompts, or dramatic cliffhangers on exhibits covering the Shoah, persecution, enslavement, or war atrocities.
- **Historical specificity over vague moralising:** Anchor the audio in one verified physical trace (e.g., an inked visa stamp, a camp inmate’s salvaged spoon, an ordinary child’s shoe) and the exact historical bureaucracy or human courage it evidences.
- **Act as a quiet moral mediator:** Speak at a slightly slower cadence (~115–125 wpm) with **2–3 second intentional silences** between beats so the pupil can process what they are looking at with dignity.

---

## 4. The 4-Beat Curator Script Blueprint (Replacing Rigid Headings)

Every Museum V2 Curator Close-Look uses four interlocking beats timed to camera keyframes on the verified archival image:

### Standard Curator Pattern (KS2 / KS3 / GCSE)
1. **Beat 1 — Gaze Anchor (0–10s, tight macro pan):** Direct the eye immediately to *one physical clue* on the surface (wear, ink bleed, crack, tool mark, small background figure) without giving away the textbook answer.
2. **Beat 2 — Maker & Material (10–25s, medium crop):** Explain *how* and *why* the object existed in its own moment — who held it, what it cost, what craft or technology made it.
3. **Beat 3 — The Turn / Tension (25–50s, secondary detail or wider view):** Reveal what changed, went wrong, or was contested — connecting the physical scratch, edit, or journey to the bigger historical turning point.
4. **Beat 4 — Open Afterthought (Last 10–15s, pull back to full object):** Leave pupils with the object intact in their mind and a single rich bridge into the linked *Go Deeper* stories or classroom lessons (zero *"And that is why this was important"* clichés).

### Solemn Witness Variant (`tone: 'solemn'`)
1. **Beat 1 — Quiet Bearing (0–12s):** Steady close frame on the preserved human trace; name plainly what the pupil is seeing. *(2s pause)*
2. **Beat 2 — Context of the Object (12–28s):** Name the specific person, family, place, or system documented by the archive.
3. **Beat 3 — What Survived (28–45s):** Explain how the object survived and what evidence it preserves without sensationalism. *(2.5s pause)*
4. **Beat 4 — Witness Hold (45–55s):** Pull gently back to full museum framing; let the factual record speak for itself.

---

## 5. Phased Rollout Strategy: 32 Flagship Spotlights Dual-Used for Outreach

Rather than attempting 192 rushed audio renders at once:
1. **Phase 1 — 32 Unit Spotlights (`1` showcase exhibit per unit):**
   - Select the richest visual, non-repetitive object from each of the 32 units (matching age-tiered durations: KS2 35–45s, KS3 50–65s, GCSE 65–80s, Shoah Solemn 45–55s).
   - Pair each with hand-checked 4-beat pan/zoom coordinates in `storyTour.beats` and single British Studio Historian TTS audio (strictly zero Edge fallback unless quota blocked, zero browser TTS).
   - Render portrait `9:16` / `16:9` dual-use cuts cleanly usable inside Museum V2 *and* as HistoryStep (@historystep) educational YouTube Shorts / Reels spotlights linking back to the live object.
2. **Phase 2 — High-Impact Journey Exhibits:** Expand selectively to the 25–30 most heavily taught journey exhibits once Phase 1 classroom feedback confirms engagement and retention.

---

## Summary of Design Guardrails for Next Sprint
1. Use **`▶ Audio Close-Look`** (hidden whenever `ex.storyTour?.beats?.length` is empty).
2. Enforce **age-tiered budgets** (`30–45s` KS2, `45–65s` KS3, `60–85s` GCSE, `40–60s` Solemn with pauses).
3. **Zero Wall-Label Redundancy** — script speaks *around and through* visual details visible under the loupe/pan rather than reading card copy.
4. Preserve **Zero-Spoiler Mystery & Multi-Perspective Voice** where appropriate, switching seamlessly to **quiet solemn mediation** for `tone: 'solemn'`.

---

## 6. Pilot V2 Addendum: Object-Type Variation & Developmental Context Scaffolding

Following critical audit of the initial 4 Pilot V1 recordings alongside **Smarthistory** object-interpretation patterns, **Neil MacGregor’s** *A History of the World in 100 Objects* ("micro-to-macro" craft), **Falk & Dierking’s *Contextual Model of Learning***, and **Sweller’s *Cognitive Load Theory***, three structural upgrades govern Pilot V2 and all future Museum V2 tours:

1. **Object-Type Pace & Entry-Move Variation (Eliminating Template Sameness):**
   Never open every tour with an identical *"Look at..."* command or repeat one fixed four-beat essay cadence across a gallery:
   - **Sculptures & Reliefs (`ks2benin_02` · Tactile Scale & Wonder):** Moderate, sensory pace — open inside the physical room and scale (*"Imagine stepping into a grand West African palace..."*) before zooming into the craft and modern museum trace.
   - **Coins & Miniature Objects (`sbe_02` · Fast Paradox Detective):** Brisk, snappy Smarthistory pace — open on the contradiction between palm-sized scrap copper and continental power, contrasting both faces before tracing Birmingham’s steam-minted rim.
   - **Printed Ephemera & Documents (`uscr_04` · Human-Voice Micro-Drama):** Conversational, unhurried momentum — open on human handling and haste (pocket crease, overnight typo), anchor the named individuals accurately, and let quoted spoken words break the printed page.
   - **Solemn Personal Relics (`shoah_06` · Quiet Archival Witness):** Sparse, unhurried cadence opening on documented date and place with intentional pauses (`1.5s–2.2s`), letting ink, thread, and a real person’s name carry the weight.

2. **Empirical Studio TTS Pacing Calibration:**
   Gemini Studio Historian voices deliver naturally at ~105–120 wpm rather than 135–145 wpm. To hit researched age ceilings, Pilot V2 tightens spoken budgets:
   - **KS2 (`ks2benin_02`):** ~75w -> ~35–46s (down from V1 `60.77s`).
   - **KS3 Coin (`sbe_02`):** ~95w with brisker `styleSuffix` -> ~45–58s (down from V1 `67.71s`).
   - **GCSE Document (`uscr_04`):** ~145w -> ~68–84s (holding V1’s effective `82.41s` GCSE window while fixing the "six women" factual slip).
   - **Solemn Witness (`shoah_06`):** ~78w + solemn holds -> ~50–64s (tightened from V1 `75.12s`).

3. **The 70/30 Developmental Scaffolding Balance (Falk & Dierking + Sweller):**
   Keep roughly 70% anchored to visible surface clues and 30% ultra-concise 5-to-10-word "invisible bridges" calibrated to UK pupils:
   - Gloss unfamiliar period terms directly inside flow (*"the Oba — Benin’s king"*, *"Persian — the language of India’s old Mughal emperors"*).
   - Anchor lesser-known historical figures with concrete human stake (*"Myrlie Evers, whose husband Medgar had been murdered two months earlier"*).
   - Clarify non-obvious bureaucratic mechanisms plainly (*"Curaçao required no entry visa — a loophole letting trapped Jewish refugees cross Soviet territory"*).

---

## 7. Addendum V3: The Curator Test, Core via Fresh Hinterland, Invisible Senses, 6 Stances & 8-Voice Ensemble

Further synthesis of **Christine Counsell’s Core & Hinterland curriculum theory**, **Jules Prown’s three-stage material-culture protocol** (*Description → Deduction → Speculation*), **Neil MacGregor’s micro-to-macro object biography**, and **Tate Britain / Smithsonian multisensory audio-description studies**, together with cross-checking live scripts against linked HistoryStep lesson prose, establishes five mandatory production standards before Leg 2+:

1. **The Curator Test (100% Archive Fact-Grounding & Specimen Honesty):**
   - Verify every physical dimension, weight, alloy/material, inscription, and date directly against the holding archive or museum catalogue before scripting — never transpose numbers or invent atmospheric filler (*"families slept..."*, invented habits).
   - Whenever an image shows an **unused blank specimen** or a **date-adjacent specimen** (e.g., an unused 1939 registration card or a July 1960 bus ticket standing in for the 1963 boycott), state that specimen status aloud plainly.
   - Whenever makers, owners, or provenance links are unknown, disclose the gap openly.

2. **Counsell’s “Core via Fresh Hinterland” (Zero Lesson-Plot Recaps):**
   - Never re-narrate the plot summary of the linked lesson. Instead, lock onto **one core historical concept** from that lesson and illuminate or consolidate it through **material hinterland** the lesson prose omits (strictly `< 35%` overlap with the right-hand `wallLabel`).

3. **The Invisible Senses (Multisensory Dual Coding):**
   - Because pupils on a screen can already see the plate, move beyond eye-only imperatives (*“Look at…”*, *“Trace…”*) to evoke verified **weight, temperature, texture, sound, handling, and bodily posture** that a glass showcase or photograph conceals.

4. **Six Rotated Curatorial Stances + Flexible 3–5 Beat Architecture:**
   - Rotate systematically across six distinct angles — *The Myth-Buster*, *The Tactile Mechanic*, *The Forensic Scar*, *The Unseen Hands*, *The Contested Afterlife*, and *The Quiet Archival Witness* (`tone: 'solemn'` only).
   - Size beat count (**3 to 5 beats**) to the object’s density rather than locking every stop into a 4-beat `zoom-in → zoom-out` mould, ending **Beat 1 cleanly on a natural curiosity hook** for teachers using `Pause at beats`, and eliminating repeated `"Look at..."` openings and em-dash Beat-4 clichés.

5. **Eight-Voice British Curator Ensemble + `spokenText` Phonetic Overrides:**
   - Rotate narrators across all 8 British Studio voices registered in `scripts/studio_voice_registry.mjs` (`male_historian`, `female_historian`, `rev_female_modern_gb`, `rev_male_modern_gb`, `rev_male_northern_gb`, `rev_female_scottish_gb`, `ks2_storyteller_female`, `ks2_storyteller_male`).
   - Support an optional per-beat `spokenText` field so the visible Transcript keeps scholarly spellings, acronyms, and non-English terms intact while Studio TTS receives clean phonetic phrasing.
