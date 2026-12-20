---
name: Step Into Engine
description: Official v2.3 architecture, place-selection gate, stage-calibrated pacing, Pull-Back Epilogue law, pixel-locked Slide wipe, multi-layer mapLayers, Class Discussion conductor mode, Eyes-First visual provenance, and 3-stage Chromium QA standard for HistoryStep: Step Into interactive historic places.
---

# HistoryStep: Step Into — Official Engine & Publishing Standard (v2.3)

Use this standard whenever designing, authoring, upgrading, or auditing any **`Step Into`** interactive historic place (`public/data/step_into/<slug>.json`, `src/data/step_into_catalog.js`, `src/engine/step_into_engine.js`, `src/engine/step_into_engine.css`).

> **Core Philosophy:** One calm, full-bleed `100dvh` viewport weaving **Living Base Map ↔ Real Place Photographs** with zero competing sidebars, zero forced quiz gates, zero clutter, and zero third-party embeds or trackers.

---

## 1. Place-Selection Gate (Do NOT Force Non-Spatial Stories)
Only greenlight a **`Step Into`** journey when **the physical ground itself does the teaching**:
- **Required:** 4–6 standing, mappable, distinct locations that explain cause, consequence, scale, or change over time (e.g., `Ypres`, `Wartime London`, `1666 London`, `Divided Berlin`, `Whitechapel`, `Pompeii`).
- **Reject:** Human-voice stories centred on a single vanished site or thin commercial-cleared visual pool (e.g., Calgarth Estate / Windermere Children). Keep those in standard lessons, Literary Companions, and Guided Source Audio rather than padding a map with generic scenery.
- **Multi-Era Time Chapters:** For richly layered cities (Berlin, London, Jerusalem), split distinct curriculum eras into separate chapters (`Divided Berlin 1945–89` vs. `Weimar & Nazi Berlin 1919–45`) sharing base cartography while keeping independent KS1/KS2/KS3/GCSE safeguarding profiles.

---

## 2. Stage-Calibrated Length, Pacing & Tone Targets

| Stage Profile | Safeguarding Flag | Stops (excl. Intro) | Audio Target | Beat Rhythm & Conductor UX |
| :--- | :--- | :---: | :---: | :--- |
| **KS1** (`stageProfile: "ks1"`, Ages 5–7) | `ks1Safe: true`, `ks2Safe: false` | **4 stops** | **2–3 min** | 2 short beats/stop; warm `.si-profile-ks1` palette; **zero** radar/sightline cones; `carpetPrompt` (`Look & Talk`) + `teacherGuide` drawer. |
| **KS2** (`stageProfile: "ks2"`, Ages 7–11) | `ks2Safe: true` | **4–5 stops** | **4–5 min** | Snappy 2–3 beats/stop, concrete scale & visual payoff; opt-in `Pause at Stops` (`discussionPrompt`). |
| **KS3 / GCSE** (`stageProfile: "ks3_gcse"`, Ages 11–16) | `ks2Safe: false` | **5–7 stops** | **6–8.5 min** | **Variable documentary rhythm** (2 beats on sharp contrast stops, 3–4 beats on anchor stops — never a rigid metronome); opt-in `Pause at Stops` (`discussionPrompt`). |

- **Zero `"Hinge"` labels:** Always use **`Class Discussion`** (KS2/KS3/GCSE) or **`Look & Talk`** (KS1) in visible UI copy.
- **Solemn Dignity (`tone: "solemn"`):** On memorials, war cemeteries, or persecution stops, keep narration measured and let the engine hold for **3.0 seconds** of silence before showing the completion overlay.

---

## 3. Pull-Back Epilogue Law (Final Stand Architecture)
Every `Step Into` journey must end with a single, clean **pull-back finale** (never a double-climax or an unrelated geographic detour):
1. **Final Stand, Beat `N-1`:** Finish the *physical site's* story in the present day (do **not** prematurely summarise the whole tour here).
2. **Final Stand, Epilogue Beat:**
   - Visually **mirror `Stand 0` in reverse** (pulling back to the full route map or regional view with **zero** new unrelated pins/arrows).
   - Dissolve to **one iconic peaceful present-day view** of that same place.
   - Synthesise the whole journey back to the unit's big enquiry question in 1 breath.
   - Close on **one open Class Discussion question** + `3.0s` solemn hold before `Journey Complete`.

---

## 4. v2.3 Composable Engine Features (`src/engine/step_into_engine.js`)
1. **Interactive `⇄ Slide` Wipe (Zero-TTS Bonus on Aligned Pairs):**
   - Any non-intro stand with `>= 2` era photos (`inEraSwitch: true`) marked with `alignedFadeSec > 0` automatically displays a **`⇄ Slide`** pill beside the era buttons.
   - `.si-wipe-box` dynamically matches the image's natural aspect ratio inside `.si-stage` so both images align pixel-for-pixel across desktop, 16:9 boards, and `390×844` mobile, with full pointer-capture drag + keyboard slider (`ArrowLeft`/`ArrowRight`/`Home`/`End`, `Escape` exits).
   - Continuous `Play` mode preserves calm cross-dissolves.
2. **Opt-In `Pause at Stops` Whiteboard Conductor Mode:**
   - Adding `discussionPrompt` to KS2/KS3/GCSE stands automatically enables the quiet **`Pause at Stops`** topbar toggle (default **OFF** for pupils; hidden on `< 640px` mobile). When ON, playback pauses at the end of each stop with a sleek dark-slate **`Class Discussion`** card and `Next Site ›` button.
   - KS1 (`carpetPrompt`) continues pausing automatically with the warm amber **`Look & Talk`** card.
3. **Generalised Multi-Layer Maps (`mapConfig.mapLayers`):**
   - In addition to `locatorImage` (`wartime` / base) and `modernLocatorImage` (`modern`), future tours can declare arbitrary stacked overlays:
     ```json
     "mapLayers": [
       { "id": "sectors_1945", "src": "/images/step_into/.../sectors_1945.png", "alt": "...", "hidePins": true },
       { "id": "wall_1961", "src": "/images/step_into/.../wall_1961.png", "alt": "...", "hidePins": false }
     ]
     ```
   - Any cue with `"view": "map", "mapStyle": "sectors_1945"` smoothly cross-fades that layer in (`1.5s`).
4. **Optional Woven Primary Voice Eyebrow (`beat.speakerBadge`):**
   - Keep **max 1–2 short (8–12s) verified primary-source quotes per tour** woven straight into the audio stream with a contrasting Studio voice and `"speakerBadge": "Eyewitness · Aug 1961"` — zero drawer clutter.
5. **Final-Beat Cue Stepping:**
   - Both `<` and `>` buttons remain enabled whenever paused on a multi-cue beat (including the final Epilogue beat) so teachers can step through map → closing panorama cleanly without keyboard shortcuts.

---

## 5. Visual Provenance, Cartography & Eyes-First Gate
1. **Eyes-First Inspection:** Run `read_file` on **every** image and baked map before captioning, aligning, or assigning provenance.
2. **3-Tier Authenticity Badges:** Use `provenanceTier: "comparison"` (archival comparison from a comparable site, excluded from KS2/KS3/GCSE era switches unless KS1) or `provenanceTier: "nearby"` (contextual view nearby) with a clear `locationNote`. Exact-site pixel-locked views omit `provenanceTier` and set `inEraSwitch: true` + `alignedFadeSec`.
3. **100% Commercial Clearance:** Every asset MUST be `PD`, `CC0`, `CC BY`, `CC BY-SA`, `OGL v3.0`, or Hub IP (`ODbL 1.0` static OpenFreeMap bakes — zero runtime pings). Register every asset in `public/data/step_into/<slug>_provenance.json` AND `scripts/master_rights_database.json`, then run `node scripts/generate_rights_register_pdf.cjs`.
4. **Zero AI Images & Zero School Names:** Strictly follow workspace commercial neutrality and no-AI policies.

---

## 6. Mandatory Audio, Build & 3-Stage QA Gates
1. **Audio & R2:** Synthesise narration via `node scripts/sync_step_into_studio_audio.mjs <slug>` (hash-cached, `gemini-3.8-flash-tts`, **never** edit existing `beat.text` on finished tours unless factual/safeguarding error or explicit rewrite request), then run `npm run sync:audio:r2` (and `npm run sync:pdfs:r2` if bibliography PDFs changed).
2. **Audits:** Pass `npm run build`, `npm run audit:provenance`, `npm run audit:security`, and `node scripts/verify_sanitization.cjs`.
3. **Chromium Visual QA:** Capture & inspect via `read_file`:
   - Target tour (map intro, `⇄ Slide` wipe mode at ~40–50%, `Pause at Stops` / `Look & Talk` card, Epilogue pullback + closing view, completion overlay)
   - `390×844` mobile (`0px` horizontal overflow, clean topbar)
   - Neighbour stage sanity check across KS1 (`london_1666`), KS2 (`wartime_london`), and KS3/GCSE (`ypres`).
