# Gemini TTS API Backlog & Audio Memory Bank

> **Purpose:** Persistent queue of Studio TTS audio synthesis jobs deferred while Gemini AI Studio monthly billing/credit cap (`HTTP 429`) is reached.
> **How to Execute When Credit Resets:** When the user says *"We have more TTS credit"* or *"What TTS work is pending?"*, read this table, run every `⬜ PENDING` command in order, run `npm run sync:audio:r2` to delta-upload new `.mp3` files to Cloudflare R2 (`media.historyrevisionhub.co.uk`), verify the output, and mark each completed row `✅ DONE` with the date.

---

## 🎙️ Pending Gemini TTS Jobs

| ID | Status | Scope / Asset | Why Deferred | Exact Command(s) to Run | Estimated Scope |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TTS-001** | `⬜ PENDING` | **Masterpiece Gallery:** `parallel_cme_1967_wall_and_bridge` (Parallel Witness 1967 Diptych) | Swapped `western_wall_1967.jpg` (`Not-PD-US-URAA`) → `rabbi_goren_shofar_western_wall_1967.jpg` (`CC BY-SA 4.0`, GPO `D327-043`) on `07 Dec 2026`. Image, hotspots, credits, and pan/zoom coords are live; beats `b1` & `b2` in `data/source_tours_specs/masterpiece_gallery.json` need TTS re-synthesis to narrate Rabbi Goren's shofar & Torah scroll instead of the 3 paratroopers. | `node scripts/compile_gallery_dialogue_tours.mjs --only=parallel_cme_1967_wall_and_bridge`<br>`npm run sync:audio:r2` | **Tiny** (2 cached-miss beats only; other 6 beats cached at `$0.00`) |

---

## 🔒 Future Scheduled / Frozen TTS Work (Not Yet Ready to Run)

| ID | Status | Scope / Asset | Unlock Date / Condition | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **TTS-F01** | `🔒 FROZEN` | **`monarchy_religion_power`** (5 → 7 Lesson Expansion) | **24 Dec 2026** (Classroom Desk-Copy Freeze ends) | Full Studio TTS for expanded 7-lesson unit per `.agents/monarchy_religion_power_7_lesson_blueprint.md` (run only after freeze lifts and prose is signed off). |

---

## ✅ Completed TTS Jobs Log

*(None yet — move completed rows here with completion date and R2 sync confirmation.)*
