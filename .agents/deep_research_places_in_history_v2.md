# Deep Research & Master Planning Dossier (v2): Location-Driven Virtual Fieldwork on HistoryStep

> **Date:** 17 December 2026  
> **Status:** Deep Research & Architecture Re-Evaluation Complete — Open for Design Refinement (Zero Code Written)  
> **Supersedes / Expands:** `deep_research_places_in_history.md` (v1)  
> **Scope:** All Key Stages (**KS2, KS3 & GCSE** — Ages 7–16) across `historystep.co.uk`. Strictly separate from private guiding notes in `G:\My Drive\Battlefield_Guiding\`.

---

## 1. Honest Critique of Our Existing Architecture (Why We Should NOT Just Copy `aqa_historic_environment.js`)

In v1, the instinct was to bolt this feature onto `src/aqa_historic_environment.js`. Auditing the actual codebase (`src/aqa_historic_environment.js`, `src/engine/museum_v2_map.js`, `src/cp_britain_whitechapel_atlas.js`, `package.json`) reveals **four major flaws** with recycling `aqa_historic_environment.js` as the foundation:

1. **Rigid Single-Photo Slideshow Trap:** `aqa_historic_environment.js` forces every stop into one flat `<img>` (with optional Ken Burns pan) above two fixed cards (`What You Are Looking At` and `Why It Scores Marks`). It cannot adapt to what a specific location actually demands — e.g., a 3-era *Then & Now* slider for Ypres Cloth Hall, a faded 1889 Charles Booth overlay for Whitechapel, a 360° interior of a Skara Brae stone house, or an elevation sightline of Passchendaele Ridge.
2. **Spatial Disorientation ("Binary Map Toggle"):** Its `Overview Map` button swaps the stop photograph completely out for a flat overview image. Cognitive-load research on virtual field trips shows that separating the 2D map from the micro-stop causes **"Lost in Cyberspace" disorientation** — pupils forget *where* the detail sits relative to the wider landscape.
3. **GCSE Exam-Cramming DNA:** Exam seals, Paper 2B Q4 scaffolding, and dense dual cards create heavy extraneous cognitive load for KS2 (ages 7–11) and make KS3/GCSE feel like revision homework rather than authentic historical discovery.
4. **Under-Using Infrastructure We Already Own:** `package.json` and `src/engine/museum_v2_map.js` **already ship** `maplibre-gl` (`^6.22.0`), `pmtiles` (`^4.5.0`), a self-hosted Web Worker, and `scripts/sync_maps_to_r2.mjs` pushing to `https://media.historystep.co.uk/maps/` with zero egress fees and zero third-party cookies. We don't need to settle for static flat images!

**Verdict:** Keep `aqa_historic_environment.js` for its dedicated AQA Paper 2B Q4 exam studio, and build a **new, purpose-built, location-adaptive Spatial Enquiry Engine** that reuses our existing R2 audio/map pipeline (`resolveAudioUrl`, `resolveMapUrl`, `pmtiles`) without inheriting slideshow limitations.

---

## 2. Pedagogy & Digital Heritage Research Findings (UK Evidence Base)

Synthesised from **The Historical Association (*Teaching History*)**, **UCL Press / immersive history research**, **Nielsen Norman Group virtual tour UX**, **Sweller's Cognitive Load Theory**, and real-world post-mortems of **Layers of London (IHR)**, **Museum of London Streetmuseum**, **CyArk / Tapestry**, and **Anne Frank House VR**:

### A. Four Non-Negotiable Pedagogical Principles
1. **Solve the "Empathy Trap" (UCL Research):** High-immersion virtual tours (*Anne Frank VR*, *CyArk*) generate emotion, but often *suppress* historical thinking — pupils become passive tourists instead of historians. **Fix:** Deliberately build analytical friction into the UI (e.g., contrasting eyewitness voices on the same spot, toggling between "what looks old" and "raw archival evidence").
2. **Landscape as a Palimpsest & Rephotography (Ypres Cloth Hall Model):** A *palimpsest* is a manuscript scraped clean and written over where older layers still bleed through. Ypres Cloth Hall is the textbook example:
   - *Layer 1:* 13th–14th century medieval cloth-trade powerhouse.
   - *Layer 2:* 1914–1919 total skeletal ruin under German artillery.
   - *Layer 3:* 1920s–1967 stone-by-stone reconstruction masking trauma, with deliberate shrapnel scars left un-repaired.
   - **Pedagogical Punch:** A **3-stage Then & Now slider (`1914 → 1919 → Today`)** creates an instant cognitive puzzle in 3 seconds: *"How can a 700-year-old medieval building be younger than your great-grandparents — and why did the people of Ypres rebuild it identically instead of building something modern?"*
3. **Prevent "Lost in Cyberspace" & Seductive Details (Sweller CLT):** Free-roaming 3D/VR worlds exhaust working memory — especially for ages 7–11 — before historical reasoning even starts. **Fix:** Anchor every micro-stop to a **persistent 2D spatial orientation anchor (mini-map or trail bar)**, segment into 4–7 crisp stops, and pair spoken narration with sparse on-screen text (dual-coding) rather than competing paragraphs.
4. **Multivocality (The *Layers of London* Advantage):** Single-narrator tours risk presenting a single, monolithic interpretation. Pinning **two contrasting human voices** to the same physical location (e.g., Belgian refugee returning to Ypres in 1919 vs. British RAMC stretcher-bearer in 1917; Whitechapel lodging-house lodger vs. Metropolitan Police constable; East vs. West Berlin resident) turns a place into a genuine historical enquiry.

---

## 3. Recommended Technical Architecture: "Location-First Composable Lenses"

Instead of one rigid template, every site is a lightweight JSON manifest (`0 KB` added to the main bundle, lazy-loaded on demand) composed from **6 modular, self-hosted Interactive Lenses**. Each location chooses **only the lenses that serve its physical story**:

| Lens ID | Interactive Mechanic | Best-Fit Locations | Tech & Weight (100% Self-Hosted, Zero Trackers) |
| :--- | :--- | :--- | :--- |
| **`then_now`** | 2-way or **3-era** rephotography comparison slider (e.g., `1914 \| 1919 \| Today`) with `44×44px` tap-to-jump handle & keyboard arrows | Ypres Cloth Hall, Berlin Wall / Potsdamer Platz, Brick Lane, Pompeii (ruin vs. reconstruction) | Custom native Web Component (`<hh-time-wipe>`) using CSS `clip-path` — **~2 KB**, 60fps, zero scroll-trap, full ARIA `role="slider"`. |
| **`map_layers`** | Pan/zoom georeferenced historical map with **opacity / time fader** over modern streets or terrain + stop pins | 1917 Ypres Trench Map, 1889 Charles Booth Whitechapel Map, 1961 Berlin Sectors, Roman Londinium | Already-installed **MapLibre GL + PMTiles** served from R2 (`media.historystep.co.uk/maps/`), lazy-loaded only for sites using this lens (~300 KB gzipped on demand). For KS2 pictorial maps, lightweight **pan/zoom SVG** (~3 KB). |
| **`forensic_plate`** | High-res archival/fieldwork photograph with numbered **evidence pins** & optional deep-zoom magnifier | Shrapnel scars on Ypres masonry, Goulston St clue, Pompeii bakery/graffiti, Sutton Hoo helmet | Native high-res pin layer (~4 KB) + optional lazy-loaded **OpenSeadragon** (~55 KB) only on ultra-high-res maps/manuscripts. |
| **`panorama_360`** | Equirectangular 360° "Look Around" view anchored to a 2D minimap compass | Preserved trench/dugout, Menin Gate vault, Skara Brae stone house, Roman Bathhouse | Lazy-loaded **Pannellum** (~21 KB gzipped, zero dependencies, CSS3 fallback for cheap school Chromebooks, mobile gyroscope). |
| **`cutaway_sightline`** | Annotated architectural cutaway, floorplan, or topographic elevation sightline | Passchendaele Ridge artillery sightline, Skara Brae drainage/roofing, Norman Motte & Bailey, Trench cross-section | Pure bespoke inline **SVG** (~5–10 KB), crisp on 4K boards & printable into workbooks. |
| **`voices_on_spot`** | *(Overlay attachable to any stop)* Toggle between 1–2 contrasting human eyewitnesses standing at that exact spot + Studio audio | Universal across all sites (multi-perspective compliance built into schema) | R2-hosted Studio MP3s via `resolveAudioUrl()`, single-stream player, collapsible transcript. |

### Classroom + Mobile Dual-Mode Ergonomics ("Hub & Spoke")
Research on classroom 1080p/4K interactive whiteboards vs. `390px` pupil devices highlights a critical split:
- **Board / Projector Mode (1-Tap Toggle for Teachers):** Full-bleed visual stage (90% viewport height), strips dense text cards, moves Prev/Next/Play/Lens controls to the **bottom edge** (Fitts's Law — reachable on an 86" interactive board without stepping up), displays only the short **Class Discussion** prompt on demand.
- **Pupil Study Mode (Desktop / Chromebook / `390px` Mobile):**
  - Persistent compact **Spatial Strip / Mini-Map** showing Stop `N of M` so pupils never lose geographical orientation.
  - Active **Location Lens** (slider, layered map, 360°, or clue photo) front-and-centre.
  - Compact audio player + **collapsible** Evidence Note, Contrasting Voices, and (for GCSE) optional Exam Link drawer so cognitive load stays low.
  - Zero scrolljacking; respects `prefers-reduced-motion` and KS2 `Calm Read`.

### Historical Map & Photography Commercial-Rights Check
- **1917 WWI Trench Maps (War Office / OS):** Out of copyright (Public Domain). Verify repository terms: **National Library of Scotland (NLS)** offers many trench/OS layers under **CC-BY** (commercial use permitted with attribution; check individual collection tags to avoid `CC-BY-NC` sheets). **Library of Congress** pre-1929 holdings are PD.
- **Charles Booth 1889 Poverty Map:** Underlying map is Public Domain; **David Rumsey Map Collection** explicitly permits free commercial use in digital educational media with attribution (just not stand-alone facsimile print sales). Also check our already-verified SVG assets in `public/images/crime_punishment/atlas/`.
- **Modern "Now" & 360° Photography:** Ideal blend of **original fieldwork photography** (100% Hub IP, zero rights friction — especially powerful for Ypres, Normandy, Berlin, UK castles/Roman sites) and Wikimedia Commons `CC0` / `CC-BY` / `CC-BY-SA` / `OGL v3.0` imagery logged in `scripts/master_rights_database.json`.

---

## 4. Naming & Pull-Factor Research (Replacing "Places in History")

### Names to Reject (Verified Competitor Clashes or Low Pull)
| Rejected Name | Why Rejected |
| :--- | :--- |
| **Places in History** | Textbook-chapter dry, static noun phrase, zero curiosity or verb energy. |
| **Where It Happened** | Exact tagline of existing UK history AR app **Cairn** (`cairnquest.co.uk`: *"History, where it happened"*). |
| **In the Footsteps** | Established UK battlefield history site (`inthefootsteps.org`). |
| **TimeWalk** | Heavily used by existing apps/exhibitions (`timewalkexhibition.com`, app stores); UKIPO Class 9/41 conflict risk. |
| **Field Guides** | Sounds like birdwatching or adult battlefield touring; doesn't resonate with ages 7–14. |

### Top 5 Magnetic Naming Contenders (Evaluated for Ages 7–16 + Teacher Credibility + HistoryStep Brand Fit)

Museum UX research confirms the highest-converting UK education format is a **Two-Part Title**: an active, curiosity-triggering **Hook** + a clear **Curriculum Descriptor** (for teachers & SEO).

| Rank | Feature Name | Example Site Title | Brand Synergy with **HistoryStep** | KS2 Pull (7–11) | KS3/GCSE Pull (11–16) | Teacher / SEO Value | URL Slug |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Step Inside** | *Step Inside: Ypres Cloth Hall* / *Step Inside: Skara Brae* | **10/10** — literally echoes **HistoryStep**! | **10/10** — magical, immediate presence | **9/10** — sleek, museum-grade, never babyish | Strong paired with subtitle *"Virtual Field Enquiries"* | `/step-inside/<slug>/` |
| **2** | **Time Layers** *(or **Past Layers**)* | *Time Layers: Ypres 1914–Today* / *Time Layers: Whitechapel* | **8/10** — crisp & distinct | **8/10** — fun "peel back time" hook | **9/10** — nails the *palimpsest* & slider concept | High for geography/history crossover | `/time-layers/<slug>/` |
| **3** | **Walk the Past** *(or **HistoryStep Walks**)* | *Walk the Past: Divided Berlin* | **9/10** — kinetic, matches "Step" | **8/10** — clear journey metaphor | **8/10** — grounded, active | Great for spatial/guided-walk expectations | `/walks/<slug>/` |
| **4** | **Living Ground** *(or **Ground Truth**)* | *Living Ground: The Ypres Salient* | **7/10** — serious & distinctive | **5/10** — slightly abstract for Y3–Y4 | **10/10** — authoritative, evidence-led for GCSE | Huge appeal to GCSE/A-Level teachers | `/living-ground/<slug>/` |
| **5** | **Step Back** *(or **Step Back in Time**)* | *Step Back: Pompeii, AD 79* | **9/10** — plays directly on **HistoryStep** | **10/10** — instant comprehension | **7/10** — risks sounding slightly nostalgic/TV-cliché to Y11 | Very strong UK search affinity | `/step-back/<slug>/` |

**LOCKED NAMING & MULTI-ERA ARCHITECTURE (Updated 17 December 2026):**
- **Feature Brand Name:** **`Step Into`** *(external/SEO full title: **`HistoryStep: Step Into`**)*
- **Visible Subtitle:** **`Interactive Historic Places`** *(teacher/SEO descriptor: "Virtual field enquiries for KS2, KS3 & GCSE")*
- **Place-First Naming + Multi-Era "Time Chapters" (Solving Multi-Period Sites):**
  - **Headline is ALWAYS the clean Place Name only** (no clunky date ranges bolted onto the title): **`Step Into: Ypres`**, **`Step Into: Berlin`**, **`Step Into: London`**, **`Step Into: Jerusalem`**, **`Step Into: Skara Brae`**.
  - **Single-Arc Sites** (where multiple periods form one continuous palimpsest story, like Ypres): 1 route (`/step-into/ypres/`) with a concise era pill underneath (`1304 · 1917 · Today`).
  - **Multi-Era Sites** (like **Berlin**, **London**, **Jerusalem**, **Normandy**, **York**, where different HistoryStep units study distinct eras at the same place): Grouped under **one geographic Place** with a **Time Chapter switcher**, while **every chapter keeps its own direct curriculum URL and independent KS2/KS3/GCSE safeguarding profile**:
    - e.g. `/step-into/berlin/1919-1945/` *(Weimar & Nazi Berlin — KS3/GCSE)* vs. `/step-into/berlin/1945-1989/` *(Divided Berlin — KS3/GCSE)*
    - e.g. `/step-into/london/roman/` *(KS2-safe)* vs. `/step-into/london/whitechapel-1888/` *(KS3/GCSE only)* vs. `/step-into/london/notting-hill/` *(KS3/GCSE)*
  - **In-Lesson Launch Button:** **`Step Into [Place] →`** (or **`Step Into Berlin (1945–89) →`** when launching straight into a specific Time Chapter from a lesson).
- **Clean Data & R2 Folders:** `public/data/step_into/<place>/<chapter>.json` (or `<place>.json` for single-arc sites) · R2 Audio: `public/audio/step_into/<slug>/` · R2 Maps: `public/maps/step_into/<slug>/`.

---

## 4B. Full Synthesis of HistoryStep's Existing In-House Research (Voice, Storytelling, Museum UX & Photometrics)

Rather than inventing rules from scratch, **`Step Into`** directly inherits six battle-tested standards already proven across HistoryStep's deep research archive:

1. **Voice, Accent & Anti-"AI Slop" Casting** *(from `.agents/deep_research_youtube_voice_layout_ctr_spec.md` & `scripts/studio_voice_registry.mjs`):*
   - **Ban stiff/archaic RP** for student guides (UK r/GCSE & Student Room data shows classic RP feels elitist/distant, while hyper-bubbly "tutor" voices undermine historical gravitas).
   - **KS3 & GCSE Guides:** Rotate our existing cached **`HISTORYSTEP_REVISION_VOICES`** — warm, crisp early-30s **Modern British**, **Warm Northern English**, and **Educated Scottish** (`rev_female_modern_gb`, `rev_male_northern_gb`, `rev_female_scottish_gb`, `rev_male_modern_gb`) at an energetic **150–160 WPM** with sharp consonants (survives `1.5×` playback cleanly).
   - **KS2 Guides:** Use **`KS2_STORYTELLER_VOICES`** (`ks2_storyteller_female` / `ks2_storyteller_male`) — bright, warm British museum-guide energy with zero patronising baby-talk.
   - **Authentic Eyewitness Voices (`voices_on_spot`):** Reuse our existing character voices (`ww1_british_tommy`, `ww1_german_voice`, `ww1_indian_sepoy`, `ww1_british_woman`, `aw_lakota_narrator`, etc.) reading strictly verified primary quotes ("Cite-or-Silence" — zero invented fiction).
   - **Prosody & Phonetics:** Use Gemini Studio TTS (`gemini-2.5-pro-tts`) with natural `[short pause]`/`[breath]` beats, phonetic `ttsText` overrides for tricky place names (*Ypres*, *Lakenhalle*, *Passchendaele*, *Skara Brae*), `-14 to -18 LUFS` loudness leveling, and **100% Evergreen Audio Law** (never speak temporary modern details into MP3s).
2. **0–8 Second Cold Open & Template-Free Storytelling** *(from `.agents/deep_research_youtube_retention_pitch.md` & `.agents/skills/guided-source-tour-engine/SKILL.md`):*
   - **Zero intro fluff or title cards:** Drop straight into a concrete visual contradiction or human stake in the first 5–8 seconds (e.g., wiping Ypres Cloth Hall from today back to 1919 rubble: *"Every brick here is younger than your great-grandparents — yet this building is 700 years old."*).
   - **Ban stock openers/closers:** Never repeat `[Place], [Date] —` openers or `"Step back..."` closers across stops.
   - **Optional Two-Voice Co-Discovery (`masterpiece_gallery` craft):** On flagship stops, allow two contrasting voices to co-discover a physical clue in asymmetric micro-turns (3–10 word reactions between 20–30 word reveals) rather than lecturing.
   - **Teacher-as-Conductor (`Pause & Predict`):** Port the proven `Pause between stops` whiteboard toggle + `Space` advance from `src/engine/source_tour_engine.js`.
3. **Museum V2 Layered Text & Zero Forced Quiz Gates** *(from `audits/deep_research/deep_research_museum_v2_object_pedagogy.md` — Beverly Serrell & V&A Guidelines):*
   - Serve **Streakers** (interactive Lens + `< 16w` active-voice puzzle hook), **Strollers** (concise **50–65w V&A wall label** + **3–4 telegraphic anchor bullets `<= 8w` each** respecting **Mayer's Redundancy Principle**, never duplicating the audio verbatim on screen), and **Studiers** (collapsible `<details>` drawers with bespoke stop-specific titles, full transcript, contrasting voices, and GCSE Exam Link).
   - **Zero forced quiz gates before seeing the place** — keep checks light and post-exploration.
4. **Dark-Mode Photometrics & Classroom Projector Physics** *(from `.agents/deep_research_youtube_voice_layout_ctr_spec.md`):*
   - Deep slate/navy visual stage (`#111827` / `#1A1F2B`) + crisp off-white (`#F8F9FA`) + muted gold (`#D4AF37`) prevents glare washout on aging 2,500-lumen classroom projectors AND late-night OLED eye strain on `390px` phones (while respecting KS2 `Calm Read` / `Page Tint` ergonomics).
5. **Solemn Dignity & UK DfE Political Impartiality** *(from `guided-source-tour-engine` & `deep_research_cme_impartiality_terminology.md`):*
   - Schema-level `"tone": "standard" | "solemn"` enforces quiet memorial pacing and `"Pause & Reflect"` framing on atrocity/war-dead/civilian-suffering stops, plus strict symmetry on contested sites (e.g., Jerusalem).
6. **Zero-Ping Cartography & Privacy** *(from `museum_v2_map.js` & `audit_privacy_compliance.cjs`):*
   - 100% self-hosted `MapLibre GL + PMTiles` on R2 (`media.historystep.co.uk/maps/`), self-hosted fonts, zero third-party embeds/cookies, zero PII, and 100% commercial-cleared imagery registered in `scripts/master_rights_database.json`.

---

## 4C. Master Tour Guiding Craft Translated Into Digital UX (IGBG, Blue Badge, Tilden & Sam Ham's TORE)

Synthesised from **International Guild of Battlefield Guides (IGBG)** methodology, **UK Blue Badge Tourist Guiding** craft, **Freeman Tilden's Six Principles of Interpretation (1957)**, and **Sam Ham's TORE Model** (*Thematic, Organized, Relevant, Enjoyable*):

| Physical Guiding Technique | Digital UX Translation Inside **`Step Into`** |
| :--- | :--- |
| **1. Ground Orientation First (*"Read the Ground"*)** — Orient compass, high ground, dead ground, and sightlines *before* naming dates or generals. | **Compass & Bearing Wedge:** Every Stand opens with a 1-glance sightline cue on the persistent mini-map showing *where you are standing and which direction you are looking*. |
| **2. "Framing the View" & Deliberate Reveal** — Hold back the dramatic visual until tension peaks (*"Now turn around..."*). | **Interactive Reveal State:** On *Then & Now* stops (like Ypres Cloth Hall), open on the pristine modern facade (`0%`) while the opening 8s hook sets up the paradox — then let the pupil's thumb/mouse pull the slider back to 1919 rubble! |
| **3. "The Guide's Bag" (Hidden Pocket Props)** — Keep one telling artefact/map hidden until the exact climax rather than waving five things at once. | **Single Pocket Prop Reveal (`From the Guide's Bag`):** Each Stand can tuck **1 primary prop** (e.g. a 1917 RAMC casualty tag, a 4d doss-house ticket, a Skara Brae carved stone ball) into a clean 1-tap reveal drawer triggered at the narrative turning point. |
| **4. Macro → Micro → Human Story Zoom (IGBG Stand Rhythm)** — Never dump dry orders of battle; connect strategic geography directly to one real person on that spot. | **3-Beat Stand Arc:** Ground/Geography → Wider Historical Stake (Macro) → One Named Eyewitness on this exact spot (`voices_on_spot`). |
| **5. Tilden's Provocation & Sam Ham's TORE** — One unified **Theme sentence** per site; provoke thought rather than lecture; **Tilden Principle #6:** children's interpretation is a *fundamentally different approach*, never a watered-down adult tour. | **Site Theme Banner + Provocation Prompt:** Every place carries one crisp thematic spine (e.g., Ypres: *"A city wiped off the map — that refused to disappear"*), and KS2 sites are built from scratch around child-scale concrete discovery. |
| **6. Everyday Scale Translation (Tilden Relevance)** — Translate alien distances, heights, and durations into familiar physical benchmarks. | **Scale Anchors:** Built into sightlines and wall labels (*"No Man's Land here was 45 metres wide — half a football pitch"*). |
| **7. Strategic Silence at Memorials** — Stop talking at solemn spaces so the site speaks with dignity. | **Solemn Stand Linger (`tone: "solemn"`):** On war cemeteries, memorials, and persecution sites, audio finishes with a deliberate **3.5-second silent hold** (`Pause & Reflect`) before revealing `Next Stand` — never cutting straight into a quiz pop-up. |
| **8. "Walk-and-Talk" Transition Bridges** — A 1-sentence bridge explaining *why* the group is moving to the next Stand. | **Trail Connector Trace:** Tapping `Next Stand →` animates a crisp 1-second trail hop on the mini-map with a short directional bridge (*"Walk 250m east through the Menin Gate..."*). |

---

## 5. Age-Calibration Blueprint (All Key Stages: KS2, KS3 & GCSE)

One shared engine, **three age-calibrated experience profiles** declared right in each site's JSON (`stageProfile: "ks2_lower" | "ks2_upper" | "ks3" | "gcse"` — or multi-age sites that serve an age-appropriate layer when launched from KS2 vs. KS3/GCSE):

| Dimension | KS2 Lower (Y3–4, Ages 7–9) | KS2 Upper (Y5–6, Ages 9–11) | KS3 (Y7–9, Ages 11–14) | GCSE (Y10–11, Ages 14–16) |
| :--- | :--- | :--- | :--- | :--- |
| **Safeguarding & Site Pool** | Strict U-rated, zero atrocity/battlefield gore (e.g., *Skara Brae*, *Roman Bath*, *Giza*, *Stonehenge*) | Strict U-rated, everyday-life focus (e.g., *Pompeii*, *Jorvik*, *Benin City*, *Baghdad*, *Tikal*, *Victorian Saltaire*, *London Blitz Shelter*) | Full KS3 curriculum sites (*Ypres*, *Normandy*, *Berlin*, *Medieval Castle/Town*, *Industrial Mill*, *Notting Hill*) | Exam-aligned Historic Environments & Depth sites (*Western Front/Ypres*, *Whitechapel*, *Notting Hill*, *Divided Berlin*, *Hardwick Hall / Kenilworth*) |
| **Stops & Audio Length** | **4 stops**, 20–30s warm storyteller audio | **4–5 stops**, 25–40s detective storyteller audio | **5–6 stops**, 35–55s BBC Radio 4 historian audio | **5–7 stops**, 45–65s forensic historian audio |
| **Map Literacy Style** | Illustrated / pictorial bird's-eye site map with simple landmarks | Bird's-eye site plan + simple scale/compass cue | Real georeferenced historic vs. modern map layers + sightlines | Primary-source cartography (1917 Trench Map, 1889 Booth Map) interrogated as evidence |
| **Primary Lenses Used** | `then_now` (ruin vs. reconstruction), `cutaway_sightline`, `forensic_plate` ("Spot 3 Clues") | + `panorama_360` (short guided look-around), simple `voices_on_spot` | All 6 lenses — especially `then_now`, `map_layers`, dual `voices_on_spot` | All 6 lenses + collapsible **"Source Utility / Exam Link"** drawer |
| **Cognitive Task** | Concrete observation: *"Slide the picture! What is still standing today?"* | Simple inference: *"What clue tells us who lived in this house?"* | Historical puzzle & palimpsest: *"Why rebuild a ruin to look 700 years old?"* | Evidential evaluation + contrasting perspectives + curriculum/exam transfer |
| **UI Labels & Scaffolding** | `Clue Map`, `Slide Time!`, `Listen`, `Spot the Clue`, `Calm Read` | `Explore Map`, `Then & Now`, `Listen`, `Detective Check` | `Site Map`, `Then & Now`, `Two Voices`, `Class Discussion` | `Layered Map`, `Then & Now`, `Voices on the Ground`, `Class Discussion`, `Exam Link` |

---

## 6. Illustrative Location-Driven Pilot Matrix (One Per Key Stage)

To prove the engine genuinely adapts to **both the location AND the age group** (rather than testing only one GCSE battlefield), our long-term Phase 1 showcase could be **3 contrasting pilots** (built 1 at a time, starting with whichever you pick first):

1. **Ypres Cloth Hall & Salient (KS3 + GCSE — `edexcel_medicine`, `great_war`, `great_war_part2`, `aqa_conflict_ww1`)**
   - *Hero Lenses:* **3-Era Then & Now Slider** (Cloth Hall 1914 / 1919 / Today + Menin Road), **1917 Trench Map vs. Modern Ypres Fader** (`MapLibre + PMTiles`), **Passchendaele Ridge Sightline SVG**, **Contrasting Voices** (1917 RAMC medic vs. 1919 returning Ypres resident).
2. **Whitechapel, 1888 (GCSE + KS3 — `crime_punishment`)**
   - *Hero Lenses:* **1889 Charles Booth Poverty Map vs. Modern East End Fader**, **Then & Now Street Slider** (Victorian alley/Peabody Estate vs. today), **Forensic Detail Plate** (lodging house / Brick Lane), **Contrasting Voices** (lodger vs. H Division constable).
3. **Skara Brae OR Pompeii (KS2 — `ks2_stone_to_iron_age` / `ks2_romans`)**
   - *Hero Lenses:* **Pictorial Bird's-Eye Clue Map**, **Ruin-to-Living-Home Then & Now Slider**, **Cutaway Stone House / Street Bakery**, **"Spot 3 Clues" Forensic Plate**, **360° Interior Look-Around** (Pannellum).

---

## 7. Open Planning Decisions to Lock Before Any Schema or Code

1. **Feature Name & URL:** Lock the winning title (e.g., **Step Inside** vs. **Time Layers** vs. another hybrid you prefer).
2. **Lens Priority for v1 Engine:** Which **2–3 lenses** should be built in the v1 engine core so Pilot #1 feels genuinely magical without over-engineering? *(e.g., `then_now` 2/3-era slider + `map_layers` MapLibre/PMTiles or SVG fader + `forensic_plate` pins + `voices_on_spot` audio, leaving `panorama_360` as a plug-in slot ready for when 360° media exists).*
3. **Classroom Mode vs. Pupil Mode:** Confirm whether **Board / Projector Mode** (1-tap full-bleed whiteboard view) should be a first-class v1 feature alongside `390px` mobile.
4. **Pilot #1 Choice & Assets:** Pick the exact first site (e.g., Ypres Cloth Hall & Salient, or a KS2 + GCSE pair) and confirm whether we're starting with archival imagery + your own fieldwork photos.
