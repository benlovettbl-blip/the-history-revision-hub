# Gemini TTS API Backlog & Audio Memory Bank

> **Purpose:** Persistent queue of Studio TTS audio synthesis jobs deferred while Gemini AI Studio monthly billing/credit cap (`HTTP 429`) is reached.
> **How to Execute When Credit Resets:** When the user says *"We have more TTS credit"* or *"What TTS work is pending?"*, read this table, run every `⬜ PENDING` command in order, run `npm run sync:audio:r2` to delta-upload new `.mp3` files to Cloudflare R2 (`media.historyrevisionhub.co.uk`), verify the output, and mark each completed row `✅ DONE` with the date.

---

## 🎙️ Pending Gemini TTS Jobs

| ID | Status | Scope / Asset | Why Deferred | Exact Command(s) to Run | Estimated Scope |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TTS-001** | `⬜ PENDING` | **Masterpiece Gallery:** `parallel_cme_1967_wall_and_bridge` (Parallel Witness 1967 Diptych) | Swapped `western_wall_1967.jpg` (`Not-PD-US-URAA`) → `rabbi_goren_shofar_western_wall_1967.jpg` (`CC BY-SA 4.0`, GPO `D327-043`) on `07 Dec 2026`. Image, hotspots, credits, and pan/zoom coords are live; beats `b1` & `b2` in `data/source_tours_specs/masterpiece_gallery.json` need TTS re-synthesis to narrate Rabbi Goren's shofar & Torah scroll instead of the 3 paratroopers. | `node scripts/compile_gallery_dialogue_tours.mjs --only=parallel_cme_1967_wall_and_bridge`<br>`npm run sync:audio:r2` | **Tiny** (2 cached-miss beats only; other 6 beats cached at `$0.00`) |
| **TTS-002** | `⬜ PENDING` | **AQA GCSE WWI Unit (`aqa_conflict_ww1`, `8145/1B/A`):** 12-lesson Studio TTS narrative & sources audio, Guided Source Tours + Unit Overture (`UNITS_WITH_TOUR`), 12 Cinema Quick Story audio tracks, and 60 `gemini-embedding-2` Cross-Archive vectors | Gemini AI Studio monthly billing/credit cap reached on `08 Dec 2026`. Unit prose, 12 Visual Story Sheets, 17 unit PDFs + 12 sliced per-lesson workbook PDFs, `workbook_page_map.js`, 3 `d3-geo` atlases, 60 Cross-Archive records, 3 Catch the AI cases (`--strict-grounding` 0 warnings), and Hub UI are 100% live (`AUDIO_PENDING_UNITS` temporary gate in `scripts/audit_infographics.cjs`; `female_historian` voice registered in `scripts/studio_voice_registry.mjs`). | `node scripts/sync_unit_studio_media.mjs aqa_conflict_ww1`<br>`node scripts/build_cross_archive_index.mjs`<br>Then remove `'aqa_conflict_ww1'` from `AUDIO_PENDING_UNITS` in `scripts/audit_infographics.cjs`, add `'aqa_conflict_ww1'` to `UNITS_WITH_TOUR` in `src/engine/source_tour_engine.js`, run `node scripts/audit_infographics.cjs`, and run `npm run sync:audio:r2` | **Full Unit** (12 lessons, 12 Quick Stories + 84 Visual Story audio clips, Source Tours & Overture, 60 Cross-Archive vectors) |
| **TTS-003** | `⬜ PENDING` | **Medieval England (`medieval_england`):** Studio TTS audio refresh for 11 oral-rhythm-polished narrative blocks (`L1.2`, `L2.3`, `L2.5`, `L3.1–3.5`, `L4.4–4.5`, `L5.5`) | Polished prose synced at `$0.00` on `08 Dec 2026` while Google AI Studio billing cap reached. | `node scripts/sync_unit.cjs medieval_england --audio`<br>`npm run sync:audio:r2` | **Small** (11 cached-miss blocks only; other 14 blocks + sources cached at `$0.00`) |

---

## 🔒 Future Scheduled / Frozen TTS Work (Not Yet Ready to Run)

| ID | Status | Scope / Asset | Unlock Date / Condition | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **TTS-F01** | `🔒 FROZEN` | **`monarchy_religion_power`** (5 → 7 Lesson Expansion) | **24 Dec 2026** (Classroom Desk-Copy Freeze ends) | Full Studio TTS for expanded 7-lesson unit per `.agents/monarchy_religion_power_7_lesson_blueprint.md` (run only after freeze lifts and prose is signed off). |

---

## ✅ Completed TTS Jobs Log

*(None yet — move completed rows here with completion date and R2 sync confirmation.)*
