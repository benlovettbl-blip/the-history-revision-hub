# Department Rollout Staged State & Active Handoff

> **Archive:** Full historical session logs (Sept–Dec 2026) are preserved in `.agents/task_archive_2026.md`.

## 📅 UPCOMING DATES & ACTIVE REMINDERS (Check First on Every New Chat)
| Target Date | Task | Status / How to Trigger |
| :--- | :--- | :--- |
| **When AI Studio TTS Credit Resets** | **Gemini TTS API Backlog (`6` pending jobs)** | Check `.agents/tts_backlog.md` (`TTS-001`: `parallel_cme_1967_wall_and_bridge`; `TTS-002`: full `aqa_conflict_ww1` Studio TTS, Source Tours, Cinema Quick Story audio & 60 Cross-Archive vectors; `TTS-003`: `medieval_england` Studio TTS audio refresh for 11 polished narrative blocks; `TTS-004`: `aqa_elizabethan_england` 8-block TTS refresh + `256` Cross-Archive `gemini-embedding-2` vectors; `TTS-005`: `ocr_foundations_of_rome` 3 phonetic-fix beats + `ocr_persian_empire` 120-beat Cinema v2; `TTS-006`: `industrialisation_and_empire` 2 Centrefold Artworks Audio Tours `iae_cf_cottonopolis_1852` + `iae_cf_over_london_1872`) |
| **13–14 Dec 2026** | **YouTube Next Round — `weimar_nazi_germany` Lessons 7–10** (current L3–L6 schedule runs daily at 16:00 UK through `13 Dec 2026`) | **Ready for 1-command hands-free run:** say *"Do Weimar Lessons 7–10 for YouTube"* (`render_youtube_pilot.mjs` v3 + `upload_youtube_api.mjs` OAuth already connected; see `exports/youtube/ROLLOUT_QUEUE.md`) |
| **Unfrozen (`08 Dec 2026`)** | **Optional Rebuild of `monarchy_religion_power` (5 → 7 Lessons)** | Unfrozen per user instruction; optional 5 → 7 lesson blueprint in `.agents/monarchy_religion_power_7_lesson_blueprint.md` ready whenever requested |

## 📋 Active Living Upgrade Tracker
- **Source of Truth:** `scripts/platform_upgrade_checklist_state.json` & `PLATFORM_UPGRADE_MASTER_CHECKLIST.md` (`13 / 14` complete — Phases 1–4 + `[5.1]` done; only `[5.2]` parked).
- **Desktop Word Mirror:** `C:\Users\fives\Desktop\History_Hub_Master_Upgrade_Checklist_2026.docx` (update via `node scripts/sync_upgrade_checklist_docx.cjs --complete <X.Y>`).

## ✅ Latest Completed Work (Dec 2026)
- **KS3 Workbook Gold-Standard Rollout (`WBK-03` — `industrialisation_and_empire`):** Upgraded *The Industrial Revolution (1750–1872)* from 16p to 28p (7 folded A3 sheets) importing shared `render_ks3_cornell_spread.cjs`, `render_ks3_editorial_back_cover.cjs`, and `render_ks3_centrefold_spine.cjs`: Colour diptych cover (*Coalbrookdale by Night* 1801 + *Peterloo* 1819), All-5-at-Top pure `#000000` Open-Cornell spreads, 5 grounded Deep Thinking Labs (`causal_pie`, `weighing_pyramid`, `living_graph`, `map_and_source`, `historiography_spectrum`) synced 1-to-1 with `data/industrialisation_and_empire.json` + Option A extended-writing rectos + `workbook_page_map.js`, pp. 14–15 Wyld (1852) vs Doré (1872) Contrasting Artworks Centrefold (with QR deep links queued as `TTS-006`), `28/28 ✅ OPTIMAL`, `5` sliced 4p lesson PDFs, and all sanitization/security/provenance/build gates PASS. Next up: **`WBK-04` (`australia`)**.
- **Visual Organiser Upgrade (Phases 1–4):** Replaced all legacy concept steppers across all `50/50` curriculum units (`598` widgets total) with full-width collapsed Visual Organiser drawers across 7 explicit layouts, `CLASS DISCUSSION` prompts, `prose_hash` drift locks, and full OCR Ancient + KS2/KS3/GCSE parity.
- **GCSE Spec-Lock & Card Ratio Fix (Waves A–E, `95e1072c5` + `21501e1b8`):** Achieved `0` off-spec exam stems across all `26/26` GCSE units (Edexcel 1HI0, AQA 8145, OCR J198) locked into `STRICT_EXAM_STEM_UNITS` in `scripts/lint_gcse_dok.cjs`, aligned all co-adapted model answers, mock banks, workbooks, and mastery pack PDFs, fixed USA Open-Verso stage questions, synced `medieval_england` prose/PDFs, and fixed all cropped portrait/square homepage card banners across all `48/48` units (honouring `monarchy_religion_power` freeze).
- **Games Hub Upgrade (Phases 1–3):** Pruned low-value games and shipped Full-Viewport Game Theatre (`timeline`, `detective`, `connections`, `sprint` + `siege` flagship), featuring Timeline Blitz 2.0 (BC/BCE parser & horizontal track), Archive Detective 2.0 (source microscope + bonus check), Connections Wall 2.0 (conceptual + enquiry 4×4 walls + live definitions drawer), and 60s Boss Sprint 2.0 (Examiner Gauntlet fuse bar & 2×2 arena).
- **Home Dashboard & Navigation Cleanup (Waves 1–4, `4f80e8924`):** Dual-state Home Dashboard with GCSE → KS3 → KS2 catalog priority, 2-tier filter, desktop right rail, inline pin, KS2 safeguards, 3-drill Quick Warm-Ups, Display & Access popover, 3-group sidebar, and full-screen *Catch the AI* Historical Claim Audit modal across 159 lesson banners.
- **Standalone GCSE Units Shipped (100% Digital, Print, Studio Audio & R2 Sync):**
  - `richard_and_john` (`1HI0/B2`, 12L, `26` PDFs, `43` Source Tours, `12` Cinema Quick Stories)
  - `russia_soviet_union` (`1HI0/30`, 16L, `23` PDFs, `63` Source Tours, `16` Cinema Quick Stories)
  - `warfare_british_society` (`1HI0/12`, 22L, `30` PDFs, `45` Source Tours, `22` Cinema Quick Stories)
  - `aqa_america_opportunity` (`8145/1A/D`, 12L, `17` PDFs, `25` Source Tours, `12` Cinema Quick Stories)
  - `aqa_conflict_ww1` (`8145/1B/A`, 12L, `17` unit PDFs + `12` per-lesson sliced workbook PDFs, `workbook_page_map.js`, `3` `d3-geo` Era Atlases, `60` Cross-Archive sources, `3` Catch the AI cases [`0` warnings], `137` cleared rights records, `11/11` gates PASS & `npm run build` clean; Studio TTS/Source Tours/Cinema audio + 60 `gemini-embedding-2` vectors queued as `TTS-002` in `.agents/tts_backlog.md`)
  - `gcse_cold_war` (`1HI0/P4`, 12L, full Textbooks/Workbooks/Markschemes/Retrieval Companion)
- **Media & Visual Suites:**
  - `cme_new` 5-Station *Parallel Witness* Diptych Tours + `cold_war` v7 parallel source tours.
  - `ocr_foundations_of_rome`, `ocr_alexander`, and `ocr_cleopatra` Cinema Quick Story audio & visual sheets synced.
  - `40 / 40` units have `caviglioli_svg` Quick Stories + Studio Audio + Saddle-Stitch Guided Packs routed to Cloudflare R2 (`media.historyrevisionhub.co.uk`).
- **Workspace Housekeeping (06 Dec 2026):** Trimmed `.agents/AGENTS.md` back under `< 20 KB`, archived historical `task.md` logs, cleared `temp_backups/` / `temp_sources/` / `.tempmediaStorage/` / empty root scratch files, retired legacy Netlify config/folder, moved older root trackers to `archive/docs/`, synced R2 audio, and passed `verify_sanitization.cjs`.
