# `HistoryStep: Step Into` — v1 Engine Architecture, JSON Schema & Contrasting Pilot Blueprints

> **Date:** 17 December 2026  
> **Status:** Planning Blueprint — Ready for Review Before Any Code Is Written  
> **Companion Research Dossier:** `.agents/deep_research_places_in_history_v2.md`  
> **Brand Hierarchy (Locked):** Feature **`Step Into`** *(SEO: `HistoryStep: Step Into`)* · Subtitle **`Interactive Historic Places`** · Routes **`/step-into/`** & **`/step-into/<place>/`** *(or `/step-into/<place>/<chapter>/` for multi-era places)*.

---

## 1. v1 Engine Architecture (Clean, Purpose-Built, 0 KB Main-Bundle Overhead)

### Core Modules & Zero-Tracker Pipeline
- **Lazy-Loaded Engine:** `src/step_into_engine.js` + `src/step_into_engine.css` (loaded strictly on `/step-into/` routes or when clicking an in-lesson `Step Into [Place] →` button — `0 KB` added to homepage or lesson initial load).
- **Custom Web Component (`<hh-time-wipe>`):** ~2 KB native Shadow DOM / CSS `clip-path` comparison slider supporting **2-era and 3-era** stops (e.g., `Today | 1919 | 1914`), `44×44px` tap-to-jump handle, zero vertical scroll-trap on `390px` phones, full ARIA `role="slider"` + keyboard arrows, and configurable `initialRevealPct` for **Blue Badge Deliberate Reveal** starts.
- **Directory & Multi-Era Registry:** `public/data/step_into/index.json` registers every Place and its Time Chapters, driving `/step-into/`, in-lesson launch pills, multi-era chapter switchers, and strict **KS2 Safeguarding filtering** (`ks2Safe: true` only when `?portal=ks2` or inside `ks2_*`).
- **Media & Cartography (100% Self-Hosted Cloudflare R2):**
  - Audio: `public/audio/step_into/<slug>/` → synced via `npm run sync:audio:r2` (`resolveAudioUrl()`), Gemini Studio TTS (`gemini-2.5-pro-tts`), `-14 to -18 LUFS`, 100% Evergreen Audio Law.
  - Maps: `public/maps/step_into/<slug>/` → synced via `npm run sync:maps:r2` (`resolveMapUrl()`), reusing already-installed `maplibre-gl` + `pmtiles` (`src/engine/museum_v2_map.js`) for georeferenced historical map overlays (KS3/GCSE) and lightweight bespoke SVGs for pictorial maps & sightlines (KS2 + tactical diagrams).
  - Visuals: 100% commercial-cleared archival plates (`PD` / `CC0` / `CC-BY` / `CC-BY-SA` / `OGL v3.0`) or original fieldwork photography, verified Eyes-First via `read_file` and registered in `scripts/master_rights_database.json`.

### v1 Composable Lens Toolkit (Location-Driven)
| Tier | Lens / Overlay | Purpose |
| :--- | :--- | :--- |
| **v1 Core Lens** | `then_now` | 2-way or 3-era rephotography slider (`<hh-time-wipe>`) with deliberate-reveal start state. |
| **v1 Core Lens** | `map_layers` | Georeferenced historical-vs-modern opacity fader (`MapLibre + PMTiles`) OR pictorial pan/zoom bird's-eye SVG (KS2). |
| **v1 Core Lens** | `forensic_plate` | High-res photograph with numbered clickable clue pins (0–4 pins) + optional zoom toggle. |
| **v1 Core Lens** | `cutaway_sightline` | Bespoke crisp inline SVG architectural cutaway, cross-section, or topographic elevation sightline. |
| **v1 Universal Overlay** | `compass_orientation` | Persistent mini-map strip showing Stand `N of M`, directional bearing wedge, scale anchor, and 1s animated trail hop between Stands. |
| **v1 Universal Overlay** | `guides_bag` | Single hidden pocket prop (`From the Guide's Bag`) tucked into a 1-tap reveal drawer per Stand. |
| **v1 Universal Overlay** | `voices_on_spot` | 1–2 contrasting verified primary eyewitnesses standing on that exact spot (solves UCL's "Empathy Trap"). |
| **v1 Universal Overlay** | `solemn_hold` | When `tone: "solemn"`, finishes audio with a deliberate 3.5-second silent hold (`Pause & Reflect`) before revealing `Next Stand`. |
| **v1.1 Plug-In Slot** | `panorama_360` / `deep_zoom` | Schema-ready slots for lazy-loaded Pannellum (~21 KB) and OpenSeadragon (~55 KB) when 360° or gigapixel assets are added. |

### Dual-Mode Viewport Ergonomics
1. **Board / Projector Mode (1-Tap Teacher Toggle):** Full-bleed `#1A1F2B` dark-slate stage (90% viewport height, prevents washout on 2,500-lumen classroom projectors), moves `Prev / Play / Pause & Predict / Next / Guide's Bag` to the **bottom edge** (Fitts's Law for 86" boards), hides dense text cards, and pops the **Class Discussion** prompt on demand (`Q` key).
2. **Pupil Study Mode (Desktop / Chromebook / `390px` Mobile):** Compact persistent mini-map trail strip at top → active Location Lens → concise **50–65w V&A wall label** + **3–4 telegraphic anchor bullets (`<= 8w` each)** (Mayer's Redundancy Principle) → collapsible `<details>` drawers for *Transcript*, *From the Guide's Bag*, *Voices on This Spot*, *Bespoke "Go Deeper" Chapters*, and (GCSE only) *Exam & Source Link*. Respects KS2 `Calm Read` / `Page Tint` and `prefers-reduced-motion`. **Zero forced quiz gates.**

---

## 2. Exact v1 JSON Schema (`public/data/step_into/<slug>.json`)

```json
{
  "schemaVersion": "1.0",
  "placeId": "ypres",
  "chapterId": "main",
  "slug": "ypres",
  "route": "/step-into/ypres/",
  "placeName": "Ypres",
  "chapterTitle": "A City Wiped Off the Map — and Rebuilt",
  "eraPill": "1304 · 1917 · Today",
  "themeSentence": "A city can be wiped off the map — and still shape a four-year war and a century of memory.",
  "stageProfile": "ks3_gcse",
  "ageBand": "11-16",
  "ks2Safe": false,
  "toneDefault": "standard",
  "otherChapters": [],
  "linkedLessons": [
    { "unitId": "edexcel_medicine", "lessonIndex": 20, "ctaLabel": "Step Into Ypres →" },
    { "unitId": "edexcel_medicine", "lessonIndex": 21, "ctaLabel": "Step Into Ypres →" },
    { "unitId": "great_war_part2", "lessonIndex": 1, "ctaLabel": "Step Into Ypres →" },
    { "unitId": "aqa_conflict_ww1", "lessonIndex": 5, "ctaLabel": "Step Into Ypres →" },
    { "unitId": "aqa_conflict_ww1", "lessonIndex": 6, "ctaLabel": "Step Into Ypres →" }
  ],
  "voiceCast": {
    "guide": "rev_male_northern_gb",
    "coGuide": "rev_female_modern_gb",
    "eyewitnesses": ["ww1_british_tommy", "ww1_german_voice", "ww1_british_woman"]
  },
  "mapConfig": {
    "mode": "maplibre_pmtiles",
    "center": [2.8857, 50.8511],
    "zoom": 12.2,
    "historicalOverlay": {
      "label": "1917 British Trench Map",
      "pmtilesUrl": "/maps/step_into/ypres/ypres_1917_trench.pmtiles",
      "defaultOpacity": 0.65,
      "credit": "Public Domain / NLS CC-BY"
    }
  },
  "stands": [
    {
      "id": "stand_01_cloth_hall",
      "order": 1,
      "title": "The Cloth Hall (Grote Markt)",
      "tone": "standard",
      "orientation": {
        "coords": [2.8857, 50.8511],
        "compassBearingDeg": 20,
        "sightlineLabel": "Standing in the main square, looking north at the 70-metre belfry",
        "scaleAnchor": "Longer than 12 London buses parked nose-to-tail (125m wide)",
        "walkBridgeFromPrev": null
      },
      "coldOpenHook": "Every stone you can see is younger than your great-grandparents — yet this building is 700 years old.",
      "wallLabel": "Built in 1304 from the wealth of Flanders wool, the Cloth Hall was reduced to jagged rubble by four years of German shelling. After 1919, Ypres rejected British proposals to keep the town as a permanent ruin and rebuilt every medieval arch stone by stone.",
      "anchorClues": [
        "1304: Medieval cloth-trade symbol",
        "1914–1918: Shelled into bare rubble",
        "1920s–1967: Rebuilt brick by brick",
        "Hidden scars: Shrapnel marks left visible"
      ],
      "lens": {
        "type": "then_now",
        "eras": [
          { "id": "today", "label": "Today", "src": "/images/step_into/ypres/cloth_hall_today.jpg", "alt": "..." },
          { "id": "1919", "label": "1919 Ruin", "src": "/images/cloth_hall_ruins_1919.jpg", "alt": "..." },
          { "id": "1914", "label": "1914 Before War", "src": "/images/step_into/ypres/cloth_hall_1914.jpg", "alt": "..." }
        ],
        "initialPair": ["today", "1919"],
        "initialRevealPct": 8,
        "revealCuePrompt": "Drag the slider back to 1919 — what vanished, and what survived?"
      },
      "audio": {
        "mode": "two_voice_codiscovery",
        "audioUrl": "/audio/step_into/ypres/stand_01.mp3",
        "durationSec": 48,
        "beats": [
          { "speaker": "guide", "text": "...", "ttsText": "...", "pauseAfterSec": 0.12 },
          { "speaker": "coGuide", "text": "...", "ttsText": "...", "pauseAfterSec": 0.25 }
        ]
      },
      "guidesBagProp": {
        "buttonLabel": "Open from the Guide's Bag",
        "title": "1919 British Proposal: 'Leave Ypres as a Sacred Ruin'",
        "image": "/images/step_into/ypres/ypres_ruin_debate_prop.jpg",
        "caption": "Winston Churchill wanted to buy the ruined centre as a permanent memorial. Returning Belgian families said no: 'We want our homes back, not a graveyard.'",
        "credit": "Verified primary archival record"
      },
      "voicesOnSpot": [
        {
          "role": "Returning Belgian Resident (1919)",
          "voiceKey": "ww1_british_woman",
          "quote": "Verified primary quote logged in curriculum_facts_manifest.json",
          "sourceCredit": "In Flanders Fields archive / verified primary record",
          "audioUrl": "/audio/step_into/ypres/stand_01_voice_a.mp3"
        },
        {
          "role": "British Infantryman Marching East (1917)",
          "voiceKey": "ww1_british_tommy",
          "quote": "Verified primary quote logged in curriculum_facts_manifest.json",
          "sourceCredit": "IWM Sound Archive / verified primary record",
          "audioUrl": "/audio/step_into/ypres/stand_01_voice_b.mp3"
        }
      ],
      "deeperDrawers": [
        {
          "title": "Why Rebuild a 700-Year-Old Facade Instead of a Modern Town?",
          "body": "Short 55–75w bespoke explanation of architectural palimpsest and civic resilience."
        }
      ],
      "provocationPrompt": "If your own home town were flattened in a war, would you leave one ruin standing as a warning — or rebuild every street exactly as it was?",
      "examLink": {
        "boardTags": ["Edexcel 1HI0/11", "AQA 8145", "KS3 Great War"],
        "summary": "Explains why the Ypres Salient remained a vital strategic & symbolic bottleneck throughout 1914–1918 despite being surrounded on three sides."
      }
    }
  ],
  "closingReflection": {
    "title": "Reading the Ground You Just Walked",
    "prompt": "One unifying Class Discussion question connecting all Stands back to the site's Theme Sentence.",
    "optionalQuickSpot": [
      {
        "q": "Optional 2-question light recap (never a mandatory gate)",
        "opts": ["A", "B", "C"],
        "ans": 1,
        "fb": "Concise explanation tied to the physical evidence seen on the tour."
      }
    ]
  }
}
```

---

## 3. Pilot Blueprint #1 — `Step Into: Ypres` *(KS3 & GCSE)*

- **Place & Era Pill:** **`Step Into: Ypres`** · `1304 · 1917 · Today`
- **TORE Theme Sentence:** *"How a low ring of Belgian hills turned one medieval cloth city into the most dangerous bottleneck of the Western Front."*
- **Linked HistoryStep Units:** `edexcel_medicine` (L21–22), `great_war_part2` (L2), `aqa_conflict_ww1` (L6–7).
- **Voice Cast:** `rev_male_northern_gb` (lead guide, 155 WPM) + `rev_female_modern_gb` (Two-Voice Co-Discovery on Stand 1 & Stand 4) + `ww1_british_tommy`, `ww1_german_voice`, `ww1_british_woman` for verified primary voices.

| Stand | Physical Spot & Compass Orientation | Hero Lens (Location-Shaped) | Guiding Craft & 8-Second Cold Open | Guide's Bag Prop | Contrasting Voices / Tone |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **The Cloth Hall** *(Grote Markt, looking North)* | **`then_now` (3-Era Slider: `Today \| 1919 \| 1914`)** — opens on Today (`8%`) for Blue Badge Deliberate Reveal | *"Every stone here is younger than your great-grandparents — yet this building is 700 years old. Drag the slider back to 1919."* (Two-Voice Co-Discovery) | 1919 "Leave Ypres as a Ruin?" civic debate record + shrapnel-scar masonry close-up | Returning Belgian civilian (1919) vs. British private marching east (1917) |
| **2** | **The Ramparts & The Salient Ring** *(Looking East toward Passchendaele Ridge)* | **`map_layers` (1917 British Trench Map faded over modern Ypres)** + toggleable **`cutaway_sightline`** elevation profile | *IGBG Ground-First:* *"Stand on the ramparts and look east. That gentle rise is barely 40 metres high — nine double-decker buses — yet whoever held it could see every movement inside Ypres."* | 1917 Trench Map symbol key (reading red German vs. blue British lines) | British artillery observer vs. German officer on the Messines–Passchendaele arc |
| **3** | **The Menin Road & Hellfire Corner** *(Walk 600m east out of town)* | **`forensic_plate`** (`med_kt5_l51_banner_menin_road_ypres_1917.jpg` with 3 numbered clues: timber duckboards, supply bottleneck, splintered trees) | *"Every supply wagon, ambulance, and soldier heading east had to funnel through this one road junction — and German gunners had its exact map coordinates."* | Small Box Respirator (`med_kt5_l53_b6_small_box_respirators_ypres_1917.jpg`) — Ypres was where chlorine (1915) & mustard gas (1917) first struck | British supply driver vs. Indian Army / Commonwealth soldier holding the Salient |
| **4** | **Essex Farm Dressing Station** *(Yser Canal Bank, 2 km North)* | **`forensic_plate`** (`ypres_essex_farm.jpg`) + **`cutaway_sightline`** (Chain of Evacuation: RAP → ADS → CCS → Base Hospital) | *"Concrete bunkers carved straight into a canal bank — because above ground, a Red Cross flag was no protection from stray shells."* (Two-Voice Co-Discovery) | Field Medical Card (casualty tag pinned to a soldier's tunic to sort triage priority) | RAMC medical officer / stretcher-bearer (May 1915) vs. wounded infantryman awaiting canal-barge/ambulance transport |
| **5** | **Passchendaele & Pilckem Mud** *(4 km East of Ypres)* | **`then_now` (`1917 Flooded Crater Field \| Peaceful Farmland Today`)** + scale anchor (*"6 bearers, 4 hours for a 15-minute walk today"*) | *"Shelling shattered the underground clay drainage pipes that kept Flanders dry for centuries. When rain fell in August 1917, the battlefield turned to liquid mud."* | Trench foot inspection order & whale-oil ration | Stretcher-bearer at Passchendaele (`stretcher_bearers_passchendaele_1917.jpg`) vs. German defender inside a concrete pillbox |
| **6** | **Menin Gate & Tyne Cot** *(Solemn Finale — `tone: "solemn"`)* | **`forensic_plate`** (`ypres_menin_gate.jpg` + `ypres_tyne_cot.jpg` showing the Cross of Sacrifice built directly atop a captured German concrete pillbox) | **Strategic Silence:** Quiet, measured narration ending in a **3.5-second silent hold** (`Pause & Reflect`) — zero quiz pop-up! | Post-war wooden battlefield cross replaced by uniform Portland stone headstones | Family letter searching for a missing son vs. Imperial War Graves Commission principle of equal burial |

### Asset Inventory Check — `Step Into: Ypres`
- **Already Verified in `public/images/` (~75% ready):** `cloth_hall_ruins_1919.jpg`, `ypres_cloth_hall.jpg`, `ypres_menin_gate.jpg`, `ypres_essex_farm.jpg`, `ypres_tyne_cot.jpg`, `aerial_trench_ypres.jpg`, `stretcher_bearers_passchendaele_1917.jpg`, `med_kt5_l51_banner_menin_road_ypres_1917.jpg`, `med_kt5_l52_banner_passchendaele_mud_q5943.jpg`, `med_kt5_l53_b6_small_box_respirators_ypres_1917.jpg`, `l07_src_b_passchendaele_chateau_wood_1917.jpg`, `crummack/map_ypres_boesinghe_1915.jpg`.
- **Small Sourcing List Before Build:**
  1. Matched-angle **1914 pre-war** + **modern Cloth Hall** shot (or original fieldwork photography) aligned to `cloth_hall_ruins_1919.jpg` for a razor-sharp 3-era slider.
  2. Matched modern Passchendaele farmland view paired to the 1917 flooded crater scene.
  3. Commercial-cleared (PD / NLS CC-BY) georeferenced **1917 Ypres Trench Map** raster converted to `.pmtiles` on R2.
  4. Two bespoke Hub IP SVGs (Salient Elevation Sightline + Chain of Evacuation cutaway).

---

## 4. Pilot Blueprint #2 — `Step Into: Skara Brae` *(KS2 — Ages 7–11)*

> **Tilden Principle #6 Enforced:** Designed from scratch for ages 7–11 — **never** a shrunken GCSE tour. Short 4-Stand structure, 20–35s warm detective audio (`<= 20w` sentences), pictorial bird's-eye map (no OS coordinates), `ks2Safe: true`, `Calm Read` compatible, zero scary/atrocity imagery.

- **Place & Era Pill:** **`Step Into: Skara Brae`** · `c. 3100 BC · Orkney, Scotland`
- **TORE Theme Sentence:** *"How one wild Scottish storm uncovered Britain's oldest stone village — still furnished after 5,000 years."*
- **Linked HistoryStep Unit:** `ks2_stone_to_iron_age` (Lesson 2: *The First Farmers & Skara Brae*).
- **Voice Cast:** `ks2_storyteller_female` (lead detective guide) + `ks2_storyteller_male` (co-discovery voice on Stand 3).

| Stand | Physical Spot & Child-Friendly Orientation | Hero Lens (Location-Shaped) | Guiding Craft & 8-Second Cold Open | Guide's Bag Prop | Concrete Detective Task |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **The Bay of Skaill** *(Looking across the windy Orkney sand dunes)* | **`map_layers` (Illustrated Pictorial Bird's-Eye Map of the Village)** — warm landmarks, numbered stepping stones, zero grid clutter | *"For 4,000 years, nobody knew a village lay hidden under this grassy hill. Then one wild winter storm in 1850 ripped the sand clean away..."* · **Scale Anchor:** *"Older than Stonehenge and older than the Great Pyramid of Egypt!"* | Bone & shell bead necklace discovered in the village sand | *"Tap the 4 numbered stepping stones on the village map — why do you think the builders huddled all the houses so close together?"* |
| **2** | **House 1: Duck Through the Door** *(Crouching into the stone doorway)* | **`then_now` (`Stone Ruin Today \| Living Stone Age Home`)** — opens on bare roofless stones (`10%`) so children slide the roof, glowing fire, and furs back on! | *"Stop at the doorway and bend your knees! This entrance is barely 1 metre tall — shorter than you. Slide the picture to see why."* | Polished Neolithic stone axe (`neolithic_polished_stone_axe.jpg`) — showing how they cleared/worked wood & bone without metal | *"Slide between Today and 3100 BC! What disappears — and why did the doorway stay tiny?"* *(To block freezing Atlantic gales!)* |
| **3** | **Stone Furniture & Mystery Objects** *(Inside House 1 facing the central hearth)* | **`forensic_plate`** (`skara_brae_stone_dresser_hero.jpg` with **3 bright clue stars**: 1. Stone dresser facing the door, 2. Stone box-beds, 3. Sunken floor tank) | *"Look straight ahead as you step inside. That stone shelf is the first thing every visitor saw — like a 5,000-year-old trophy display!"* (Two-Voice playful detective chat) | **Carved Neolithic Stone Ball** (`museum_02_neolithic_carved_stone_ball.jpg` — already verified in repo! *"Archaeologists still argue what this was for..."*) | *"Tap all 3 clue stars! Which piece of furniture surprises you most — the stone beds, the display dresser, or the sunken water tank?"* |
| **4** | **Secret Underground Drains** *(Peeling back the grassy earth around the village)* | **`cutaway_sightline` (Bespoke KS2 Illustrated Cross-Section SVG)** showing the warm blanket of earth & rubbish (*midden*) packed around the walls + stone drains running beneath each house | *"Why didn't the villagers freeze when wind howled off the sea? Look underground: they built their homes inside a giant cosy blanket of earth — and even laid stone drains under the floors!"* | Grooved Ware pottery bowl fragment (stored grain & stew over peat fires) | **Final Class Chat:** *"People used to call Stone Age humans 'simple cavemen'. What 2 clues from Skara Brae prove they were actually clever designers?"* |

### Asset Inventory Check — `Step Into: Skara Brae`
- **Already Verified in Repo:** `skara_brae_stone_dresser_hero.jpg`, `skara_brae_orkney_village.jpg`, `skara_brae_stone_beds_hearth.jpg`, `neolithic_polished_stone_axe.jpg`, `museum_02_neolithic_carved_stone_ball.jpg`.
- **Small Sourcing List Before Build:**
  1. Commercial-cleared (Wikimedia CC-BY / PD) Bay of Skaill coastline photo.
  2. Commercial-cleared Wikimedia CC-BY photo of the **Replica House interior** at Skara Brae Visitor Centre (for an authentic, zero-AI `then_now` ruin-to-living-home slider!).
  3. Two bespoke Hub IP SVGs (Pictorial Bird's-Eye Village Map + Warm Midden & Stone Drain Cutaway).

---

## 5. Pre-Build Sanity Check (Nothing Touched Until You Say Go)

Before we switch to implementation, this blueprint gives you **3 clean decision switches**:
1. **Engine Scope:** Happy with the 4 v1 Core Lenses (`then_now`, `map_layers`, `forensic_plate`, `cutaway_sightline`) + `Guide's Bag` + `Voices on This Spot` + `Board Mode` + `Solemn Hold`, keeping `360°` as a v1.1 plug-in?
2. **Pilot Order:** Build the core engine + **both** contrasting pilots (**Ypres** + **Skara Brae**) in Phase 1 to prove KS2 and KS3/GCSE side-by-side, OR ship **Ypres** first and follow immediately with **Skara Brae**?
3. **Original Fieldwork Photos (Ypres):** Do you want to drop in any of your own Ypres photography (e.g. modern Cloth Hall / Passchendaele / Essex Farm / Tyne Cot) into a folder for us to align, or should we source 100% commercial-cleared Wikimedia/archival plates first and swap yours in anytime?
