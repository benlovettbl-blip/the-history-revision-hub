# HistoryStep — Pre-Term Technical Hardening 8-Leg Autonomous Relay Protocol

> **Created:** 1 January 2027 · **Worktree:** `C:\Projects\historystep-pre-term-hardening` · **Branch:** `worktree/pre-term-hardening` (branched from `main` at `8e6b751aa`)
> **State Tracker:** `C:\Projects\historystep-pre-term-hardening\.agents\pre_term_hardening_relay_state.md`
> **Status:** ACTIVE — USER FULLY PRE-AUTHORISED END-TO-END AUTONOMOUS EXECUTION

---

## 1. User Full Pre-Authorisation (Do NOT Pause Between Legs)

On `1 January 2027`, the user explicitly pre-authorised **autonomous end-to-end execution of ALL 8 Legs** (Phases 1–6 of the Pre-Term Technical Hardening Plan, including paid 50%-off Batch Gemini Vision PDF Proofreads in Legs 6 & 7, automatic model selection per leg, and spawning chained conversations via `ConversationService`) so they do **NOT** need to prompt between legs.

- **Do NOT stop to ask the user for approval between legs.**
- **EVERY leg MUST pass a mandatory 2-Layer Double-Check Gate** before committing and spawning the next leg:
  1. **Layer A — Automated CLI & Browser Gates:** Zero failures on all leg-specific checks + `npm run build` + `npm run audit:pre-push` (or scoped subset where noted, full `audit:pre-push` on Legs 1, 2, 3, 5, 8).
  2. **Layer B — Independent Adversarial Red-Team Subagent:** Call `invoke_subagent` (`TypeName: "research"`, `Model: "Orchestrator (Neon)"`) tasked strictly with *finding defects, broken paths, regressions, or missed edge cases*. Fix EVERY valid defect found, re-verify, record the defect log in `pre_term_hardening_relay_state.md`, commit cleanly on `worktree/pre-term-hardening`, and spawn the next leg automatically via Section 5.

---

## 2. Strict Isolation & Containment Guardrails

1. **Work Strictly Inside the Worktree (`C:\Projects\historystep-pre-term-hardening`):**
   - `C:\Projects\historystep` (`main`) has active sibling-chat YouTube/KDP unstaged files (`youtube-channel-director/SKILL.md`, `amazon_books_catalog.json`, `sync_youtube_channel_tracker.mjs`, `upload_youtube_api.mjs`, `screenshot_bugfix_ledger.json`, etc.).
   - **Legs 1–7 MUST NEVER edit, stage, commit, or reset anything inside `C:\Projects\historystep`.** Read-only PDF fallback lookups into `C:\Projects\historystep\public\pdfs\` (for Vision scripts) are allowed.
   - Always run commands with working directory `C:\Projects\historystep-pre-term-hardening` (e.g., `Set-Location 'C:\Projects\historystep-pre-term-hardening'; ...`).
2. **NEVER** run `git add -A`, `git add .`, `git reset --hard`, or `git checkout -- .`. Stage explicit scoped paths only.
3. **NEVER** edit or touch KDP book compilers/configs, `data/amazon_books_catalog.json`, or YouTube upload/channel scripts unless explicitly specified in a leg below.
4. **Audio Budget Lock:**
   - **Legs 1–5:** Strictly **`$0.00` Studio TTS** (zero narrative prose edits).
   - **Legs 6–7 (Vision PDF Fix Sweeps):** Default **`$0.00` Studio TTS** (fix layout, crops, captions, maps, quizzes, glossaries, non-voiced metadata, and templates). Only synthesize delta Studio TTS (`<= 15` clips total per leg) if a genuine severe factual or safeguarding error exists inside voiced `narrative_blocks` prose; otherwise log secondary voiced prose nuances cleanly in the fix log for optional future pass (matching the proven KS3/Primary sweeps).
5. **Cloudflare Build Discipline:** Do NOT push to `origin/main` during Legs 1–7. Keep all commits local on `worktree/pre-term-hardening` until **Leg 8** merges cleanly into `main` and executes **ONE single consolidated push** after `100% PASS` on `npm run audit:pre-push`.

---

## 3. Baseline Metrics Snapshot (1 Jan 2027, `8e6b751aa`)

Track improvements against these exact measured baselines in `pre_term_hardening_relay_state.md`:
- **`dist/` Deploy Budget:** `14,562 / 20,000` files (`72.8%`), `~4.2 GB` (`public/units/` = `4,294` files / `1.61 GB`, incl. `65` stray `.pdf`s [`203 MB`], `15` stray `.mp3`s [`27 MB`], `446` `workbook_html` [`500 MB`]).
- **Chromebook GCSE Weimar Lesson Transfer:** `3.23 MB` (`1.98 MB` on `390px` mobile; Homepage `1.46 MB` / `656 ms` LCP).
- **Frontend Monolith Size:** `src/engine/lesson_renderer.js` = `10,200` lines (`595 KB`); `src/engine/lesson_renderer_helpers.js` = `9,301` lines (`430 KB`); dead `src/engine/workbook_timeline_data.js` = `488 KB` (`0` importers).
- **`scripts/` Footprint:** `2,291` files on disk (`516 MB`), `1,694` tracked, `1,305` top-level JS files, `336 MB` `scripts/qa_screenshots/`, `23.2 MB` tracked `scripts/cme_condensed_guide/`.
- **Rights DB (`scripts/master_rights_database.json`):** `10,001` entries — `4` `STOCK_AGENCY_BLOCKED`, `36` `UNRECOGNISED_LICENSE`, `48` `3D Museum Object Photo Risk` flags, `223` `callsign_archive` rows using `rights_tier`, `1,663` `CC BY-SA`/GFDL.
- **Sidecar Drift:** `3` missing `public/data/teacher_guidance/` (`great_war_part2`, `medieval_england`, `monarchy_religion_power`); `2` reverse-orphan `timelines` (`medieval_lives_and_wars`, `pre_1066_britain`); `3` reverse-orphan `mindmaps` (`ks3_local_history_detective`, `medieval_lives_and_wars`, `pre_1066_britain`); `stage_answers` (`35` vs `78`); `glossary` (`84` vs `46`).

---

## 4. Exact 8-Leg Relay Specifications

### LEG 1/8 — Canonical Sidecar Sync, Missing Teacher Guidance Fix, Dead Code & Copy Hygiene
- **Assigned Model:** `gemini-4-neon-high` *(fast, surgical multi-file verification)*
- **Tasks:**
  1. Copy missing `data/teacher_guidance/{great_war_part2,medieval_england,monarchy_religion_power}.json` → `public/data/teacher_guidance/` (fixes live 404s in `src/engine/teacher_guidance_modal.js`). Verify all `72` non-KS2 units have byte-identical `data/teacher_guidance/` ↔ `public/data/teacher_guidance/` mirrors.
  2. Copy reverse-orphan sidecars from `public/data/` → canonical `data/`:
     - `public/data/timelines/{medieval_lives_and_wars,pre_1066_britain}.json` → `data/timelines/` (`84/84` parity).
     - `public/data/mindmaps/{ks3_local_history_detective,medieval_lives_and_wars,pre_1066_britain}.json` → `data/mindmaps/` (`78/78` non-KS1 parity).
  3. Reconcile `stage_answers` (`data/stage_answers/` vs `public/data/stage_answers/`) and `glossary` (`data/glossary/` vs `public/data/glossary/`): inspect `scripts/sync_unit.cjs`, `scripts/sync_spotlight_stage_answers.cjs`, and `src/` to determine which folder is canonical vs runtime-fetched; either mirror missing canonical copies so `data/` and `public/data/` never silently overwrite each other OR document/enforce the exact direction in a new lightweight read-only gate `scripts/audit_sidecar_parity.cjs` (and wire into `package.json` as `audit:sidecar-parity`).
  4. Verify zero references to `workbook_timeline_data` across `src/`, `scripts/`, `public/`, and `vite.config.js`; delete dead `src/engine/workbook_timeline_data.js` (`488 KB`).
  5. Update stale `256` → `296` Praise Postcards counts in `exports/youtube/SOCIAL_CROSSPOST_TRACKER.md` and check live `src/` / `index.html` / `vite.config.js` strings for any stale `256` postcard references (leave `youtube-channel-director/SKILL.md` & `amazon_books_catalog.json` untouched!).
  6. Run `npm run audit:pre-push` (`14/14` PASS) + Headless Chromium spot-check of Teacher Guidance modal on `medieval_england`, `monarchy_religion_power`, and `great_war_part2` (`0` 404s, `0` page errors).
  7. **Mandatory Adversarial Red-Team Pass #1:** `invoke_subagent` (`research`, `Orchestrator (Neon)`) checking every mirror diff, sidecar parity gate, dead-code removal safety, and postcard copy consistency. Fix every valid finding.
  8. Commit cleanly on `worktree/pre-term-hardening`, update `pre_term_hardening_relay_state.md`, and spawn **Leg 2/8** via Section 5.

### LEG 2/8 — Cloudflare Pages 20,000-File Relief, `public/units/` Firewall Audit & Dead Print-HTML Eviction
- **Assigned Model:** `gemini-4-neon-high`
- **Tasks:**
  1. **Exact Consumer Audit First:** Scan every reference to `/units/` across `src/`, `vite.config.js`, `public/_headers`, `public/_redirects`, `public/sitemap.xml`, `src/digital_textbook_reader.js`, `src/data/unit_resources_catalog.js`, and `scripts/audit_app_links.cjs`. Build an exact allowlist of live web files inside `public/units/` (e.g., `visual_sheets/*.html`, active flipbook `textbook.html`, active lesson-embed HTML/assets).
  2. **Evict Stray PDFs & MP3s from `public/units/` (`65` PDFs / `203 MB`, `15` MP3s / `27 MB`):**
     - Check every one against `data/r2_pdfs_sync_manifest.json` and `data/r2_audio_sync_manifest.json` (and live HTTP 200 on `media.historystep.co.uk`). If any legitimate file is missing from R2, upload it cleanly via R2 sync first.
     - Verify zero live code references local `/units/.../*.pdf` or `/units/.../*.mp3`, then remove all stray PDFs/MP3s from `public/units/` (eliminating any Staff Passkey PDF firewall bypass!).
  3. **Exclude Print-Compiler Intermediate HTMLs & Legacy `data.js` from `dist/units/`:**
     - Inspect the `446` `workbook_html` (`500 MB`), `384` `mock_html`, `215` `retrieval_html`, `71` `sow_html`, `35` `literary_html`, `77` `worksheets`, and `89` legacy `data.js` files inside `public/units/`.
     - For any file NOT in the live web consumer allowlist: remove/move it out of `public/units/` (or filter it from `dist/` via a deterministic post-copy/Vite exclude hook + add a permanent guard in `scripts/verify_cloudflare_and_seo.mjs` so print compilers cannot accidentally re-expose full staff-only workbook/mock HTMLs publicly in `dist/units/`!).
     - **CRITICAL:** Never break `public/units/*/visual_sheets/*.html`, flipbook `textbook.html` (if loaded by `digital_textbook_reader.js`), or any file referenced by live links (`npm run audit:links` must pass `0` broken!). Check whether any `public/units/*/*.jpg|png` duplicates `public/images/` or is still actively referenced by `visual_sheets/` or `textbook.html` before touching a single image!
  4. **Safe Orphan Image Check (`public/images/`):** Run a read-only cross-repo reference scan (`data/`, `src/`, `public/`, `scripts/`) on `public/images/` and log exact orphan counts; prune ONLY 100%-proven unreferenced scratch/duplicate images (never deleting anything referenced by any script, KDP config, rights DB entry used in print, or JSON).
  5. **Measure & Verify:** Confirm `dist/` drops substantially below `14,562` (target `< 11,800` files and `> 1 GB` smaller!). Run `npm run audit:pre-push` (`14/14` PASS), `npm run audit:links`, `npm run test:e2e` (`9/9`), `node scripts/e2e_comprehensive_click_audit.mjs` (`32/32`), and Chromium spot-check of Flipbook Textbook, Visual Story Sheet, Lesson, and Museum (`0` 404s).
  6. **Mandatory Adversarial Red-Team Pass #2:** `invoke_subagent` (`research`, `Orchestrator (Neon)`) hunting for any broken flipbook, visual sheet, image 404, or remaining staff-only HTML/PDF exposure in `dist/units/`. Fix every valid finding.
  7. Commit cleanly on `worktree/pre-term-hardening`, update `pre_term_hardening_relay_state.md` (recording exact before/after `dist/` file count & GB), and spawn **Leg 3/8** via Section 5.

### LEG 3/8 — School Chromebook Lesson Payload Optimization (`3.23 MB → < 1.5 MB`)
- **Assigned Model:** `gemini-4-neon-high`
- **Tasks:**
  1. **Baseline Network Trace:** Serve `dist/` locally and profile exact network transfer (by resource type & top 15 largest requests) in headless Chromium (`1366×768` Chromebook & `390×844` mobile) for: `/` (Home), `/weimar-nazi-germany/` (Weimar Lesson 1), `/edexcel-medicine/` (Medicine Lesson 1), and `/ks2-ancient-egypt/` (KS2 Lesson 1). Record exact baseline KB.
  2. **Per-Unit Runtime Slicing (`scripts/build_unit_runtime_slices.cjs`):**
     - Build a deterministic generator (wired into `npm run build` / `build_database.cjs`) that splits monolithic multi-unit catalogues into tiny per-unit JSON slices under `public/data/unit_runtime/<unit_id>.json` (or per-unit dynamic modules) for `unit_resources_catalog`, `unit_relics`, and `workbook_page_map`, while keeping global exports 100% backwards-compatible for `Department Portal`, `Global Museum`, `Search`, and `Workbooks Zone`.
     - Update `lesson_renderer.js` and lesson-critical paths to consume ONLY the active unit's slice instead of statically bundling `1.42+ MB` of 84-unit catalogues!
  3. **Lazy-Load Heavy Sub-Panels:**
     - Decouple `src/data/museum_v2/audio_close_looks.js` (`691 KB`) so it loads dynamically ONLY when opening a Museum Exhibit/Close-Look modal (not on initial lesson render).
     - Verify `mock_exam_bank_p1_p2.js` (`339 KB`) & `mock_exam_bank_p3.js` (`369 KB`) load ONLY when opening Exam Practice / Mock Review.
  4. **In-Lesson Image Loading Hygiene:** Ensure non-hero in-lesson plates & drawer thumbnails use `loading="lazy" decoding="async"`, and generate WebP variants (updating references cleanly without breaking `verify_images.cjs` or `audit:provenance`) for any single `> 400 KB` lesson hero/banner image discovered in the network trace.
  5. **Verify Before/After Gains:** Re-run the exact same headless Chromium network profile. Target: GCSE Weimar Chromebook transfer drops from `~3.23 MB` to **`< 1.5 MB`** (and mobile `< 1.0 MB`), `CLS = 0`, `0` 404s, `0` runtime errors, all Vite chunks `< 500 kB`. Run `npm run audit:pre-push`, `npm run test:e2e`, `npm run audit:mobile`, `node scripts/e2e_comprehensive_click_audit.mjs`.
  6. **Mandatory Adversarial Red-Team Pass #3:** `invoke_subagent` (`research`, `Orchestrator (Neon)`) verifying global views (Department Portal, Global Museum, Search, Homework Studio, Exam Hub, Mobile Shell) still work identically with zero missing data, zero race conditions, and verified before/after byte savings. Fix every valid finding.
  7. Commit cleanly on `worktree/pre-term-hardening`, update `pre_term_hardening_relay_state.md`, and spawn **Leg 4/8** via Section 5.

### LEG 4/8 — `scripts/` Sprawl Archival & Rights Database Commercial Schema Hardening
- **Assigned Model:** `gemini-4-neon-high`
- **Tasks:**
  1. **Dependency-Graph Script Archival (`scripts/ → scripts/archive/2026_migrations/`):**
     - Write & run a static reachability analyzer starting from: `package.json` scripts, `scripts/CANONICAL_ENTRYPOINTS.md`, `.agents/AGENTS.md`, `.agents/skills/*/SKILL.md`, `.github/`, `vite.config.js`, and all recursive `require`/`import`/exec targets inside reachable scripts — PLUS explicitly keep all active unit compilers (`render_*`, `compile_*`, `generate_*`, `audit_*`, `verify_*`, `sync_*`, `e2e_*`, `build_*`, `check_*`, `lint_*`, `upload_*`, `export_*`).
     - Move ONLY strictly unreachable one-off 2026 patch/migration/temp scripts (`patch_*`, `fix_*`, `migrate_*`, `oneoff_*`, `tmp_*`, `debug_*`, etc.) into `scripts/archive/2026_migrations/`. Never delete any script—pure `git mv` so history stays 100% intact.
     - Remove untracked local `scripts/qa_screenshots/` (`336 MB`) if present in worktree and ensure `.gitignore` covers `scripts/qa_screenshots/` and `scripts/.cross_archive_embeddings_cache.json`. Check git-tracked `scripts/cme_condensed_guide/` (`16` files, `23.2 MB`)—if confirmed unreferenced anywhere, move/archive cleanly out of active `scripts/`.
     - Update `scripts/CANONICAL_ENTRYPOINTS.md` so every listed command resolves cleanly.
  2. **Rights Database Commercial Schema Hardening (`scripts/master_rights_database.json`):**
     - Inspect all **`4` `STOCK_AGENCY_BLOCKED`** entries surfaced by `node scripts/audit_kdp_commercial_rights.cjs --audit-db`! Verify whether each is an actual stock image in live use or a mislabelled PD/archive citation; if any real stock image exists in live use, replace it with a verified Eyes-First PD/CC0 asset (or correct the citation if genuinely PD/NARA/LOC!).
     - Inspect and normalize all **`36` `UNRECOGNISED_LICENSE`** entries and all **`223` `callsign_archive`** rows (`rights_tier` → `rights_status`).
     - Add clean, deterministic `commercial_kdp_eligible: true|false` and `photo_type: "2d_scan"|"3d_object"|"photograph"|"vector_ip"|"text_extract"` metadata fields across `scripts/master_rights_database.json` (auditing all `48` flagged `3D Museum Object Photo Risk` entries so genuine 2D prints/historical photos are distinguished from modern 3D museum photographs!).
     - Update `scripts/audit_kdp_commercial_rights.cjs` (if needed) to honour verified `photo_type` + `commercial_kdp_eligible`, and verify `0` `STOCK_AGENCY_BLOCKED` and `0` `UNRECOGNISED_LICENSE` remain in `--audit-db`.
     - Rebuild `public/data/master_rights_register.json` & Rights Register PDF (`node scripts/generate_rights_register_pdf.cjs`) and sync updated PDF if needed.
  3. **Verify:** `npm run audit:provenance`, `node scripts/audit_kdp_commercial_rights.cjs --audit-db`, `node scripts/audit_kdp_commercial_rights.cjs --scan-all-kdp`, and `npm run audit:pre-push` (`14/14` PASS).
  4. **Mandatory Adversarial Red-Team Pass #4:** `invoke_subagent` (`research`, `Orchestrator (Neon)`) verifying zero broken `package.json` or skill script references, zero genuine stock images left, accurate 3D-vs-2D museum classifications, and clean provenance gates. Fix every valid finding.
  5. Commit cleanly on `worktree/pre-term-hardening`, update `pre_term_hardening_relay_state.md`, and spawn **Leg 5/8** using **`gemini-4-carbon-medium`** (with automatic fallback to `gemini-4-neon-high` if alias unavailable) via Section 5.

### LEG 5/8 — Safe, Incremental Modularization of `lesson_renderer.js` & `lesson_renderer_helpers.js`
- **Assigned Model:** `gemini-4-carbon-medium` *(preferred architectural refactoring model; auto-fallback `gemini-4-neon-high`)*
- **Strict Rule:** Pure mechanical extraction — **ZERO intentional behaviour changes, ZERO visual/DOM drift, ZERO broken window globals or event bindings!**
- **Incremental Extraction Plan (run `npm run build && npm run test:e2e` after EACH step!):**
  1. Extract `src/engine/lesson/archival_source_projector.js` (`ensureArchivalSourceProjectorStyles`, `openArchivalSourceProjector` — lines `9739–10200` of `lesson_renderer.js`).
  2. Extract `src/engine/lesson/source_drawer_renderer.js` (Layer 3 Primary Sources `A–E`, `formatKs2SourceProvenanceHtml`, verse/poetry rendering, Layers of Inference, Class Discussion boxes, source drawer HTML builders).
  3. Extract `src/engine/lesson/narrative_stage_renderer.js` (Layer 1/2 5-Stage narrative blocks, Stage Questions, Spotlight hooks, Museum Plate actions `resolveMuseumPlateExhibit`/`renderMuseumPlateActionHTML`, Visual Organiser mounts).
  4. Extract `src/engine/lesson/lesson_launchpad_and_donow.js` (sticky bar, 6-pill Launchpad, Do Now timer/retrieval panels, Learning Objectives, Vocab Flip stage from `lesson_renderer_helpers.js`).
  5. Extract `src/engine/lesson/exam_and_projector_panes.js` (Projector panes, Part 2 Whiteboard, Follow-Up / Source Utility / Interpretations / BBS tasks, Crummack interactive features, `initLessonGlobalWindowControllers`).
  6. Keep `src/engine/lesson_renderer.js` as a clean `< 2,500`-line orchestrator (target `< 1,800` lines if cleanly separable without convoluted plumbing) and ensure `src/engine/lesson_renderer_helpers.js` re-exports EVERY moved exported symbol so 100% of external importers keep working untouched!
- **Full Multi-Surface Regression Gate:**
  - `npm run audit:pre-push` (`14/14` PASS)
  - `npm run test:e2e` (`9/9`)
  - `npm run audit:mobile` (`120/120`)
  - `node scripts/e2e_comprehensive_click_audit.mjs` (`32/32`)
  - **4-Audience Headless Chromium Screenshot QA** (visually inspected via `read_file`):
    - **GCSE** (`weimar_nazi_germany` L1: Stage Questions open, Part 2 Projector, Source A projector modal, Exam Practice tab, Teacher Mode)
    - **KS3** (`russia_china_revolutions` L1: Thinking Lab drawer, `concept_widget`, Source drawer, Map)
    - **KS2** (`ks2_ancient_egypt` L1: Calm Read, Trading Cards, Detective Source badge, `390px` mobile)
    - **KS1** (`ks1_great_fire_of_london` L1: clean rendering, zero errors)
- **Mandatory Adversarial Red-Team Pass #5:** `invoke_subagent` (`research`, `Orchestrator (Neon)`) inspecting every extracted module for subtle closure/hoisting/window-global bugs, circular imports, bundle size regressions, or broken click handlers. Fix every valid finding.
- Commit cleanly on `worktree/pre-term-hardening`, update `pre_term_hardening_relay_state.md` (recording exact line counts before/after!), and spawn **Leg 6/8** (`gemini-4-neon-high`) via Section 5.

### LEG 6/8 — Paid 50%-Off Batch Gemini Vision PDF Proofread & Fix Sweep: UK GCSE (`Remaining Edexcel 1HI0` + `AQA 8145`)
- **Assigned Model:** `gemini-4-neon-high` *(paid Batch API `gemini-4-neon` pre-authorised by user on 1 Jan 2027!)*
- **Tasks:**
  1. Build `scripts/audit_gcse_uk_pdfs_vision.mjs` modelled directly on proven `scripts/audit_ks3_pdfs_vision.mjs` (`MODEL = 'gemini-4-neon'`, 50%-off Batch API, 8-page chunks auto-halved to 4 pages if `> 5.5 MB`, `--resume`, searching `public/pdfs`, `C:\Projects\historystep\public\pdfs`, and R2 download cache `temp_backups/gcse_uk_vision_cache/` if any PDF is only on R2).
  2. Scope strictly to **unaudited core Master Textbooks + Master Pupil Workbooks** across:
     - **AQA GCSE `8145` (11 units):** skip `aqa_germany_textbook.pdf` & `aqa_cold_war_textbook.pdf` (already audited in Flagship 32); audit all remaining AQA core textbooks & workbooks.
     - **Remaining Edexcel GCSE `1HI0` (17 units):** skip the exact flagship PDFs already audited in `scripts/audit_school_pdfs_vision.mjs` (`weimar_nazi_germany_textbook`, `weimar_nazi_germany_pupil_workbook`, `cme_new_textbook`, `crime_punishment_textbook`, `crime_punishment_pupil_workbook`, `eee_student_textbook`, `edexcel_medicine_textbook_{medieval,modern,western_front}`, `edexcel_medicine_pupil_workbook_western_front`, `gcse_cold_war_textbook_KT1`). Audit the remaining core Master Textbooks + Master Pupil Workbooks across Edexcel `1HI0` (split cleanly into 2 batches if `> 750` pages so `HARD_PAGE_CAP` is respected cleanly!).
  3. Run read-only Batch Vision audit (`--dry-run` first to verify exact page count & cost estimate, then live Batch run!). Write full Master Report to `audits/gcse_uk_pdfs_vision/GCSE_UK_PRINT_VISION_PROOFREAD_MASTER.md` and mirror to `G:\My Drive\HistoryStep Exports\audits\GCSE_UK_PRINT_VISION_PROOFREAD_MASTER.md`.
  4. **Eyes-First Triage & Fix Sweep (`audits/gcse_uk_pdfs_vision/GCSE_UK_FIX_SWEEP_LOG.md`):**
     - Render PNGs and Eyes-First inspect EVERY flagged `HIGH` (filtering out Vision hallucinations!).
     - Fix **100% of verified genuine `HIGH`s** + all quick zero-TTS layout/caption/crop/map/typo `MED` defects (`$0.00` TTS default; `<= 15` delta Studio TTS ONLY for genuine severe factual/safeguarding errors in voiced prose; log minor secondary voiced prose nuances cleanly in the fix log).
     - Recompile ONLY affected PDFs (`0px` overflow, `pdf-parse` verified), visually re-verify EVERY fixed page via `read_file` PNGs, run `audit:textbook-pure`, `audit:provenance`, `verify_images`, and delta-sync updated PDFs (and any delta audio) to Cloudflare R2 (`npm run sync:pdfs:r2`, `0` failed, `0` deletions!).
  5. **Mandatory Adversarial Red-Team Pass #6:** `invoke_subagent` (`research`, `Orchestrator (Neon)`) verifying every `HIGH` disposition (fixed vs proven false positive), zero school-anonymity leaks, R2 sync parity, and zero broken gates. Fix every valid finding.
  6. Commit cleanly on `worktree/pre-term-hardening`, update `pre_term_hardening_relay_state.md` (logging exact PDFs/pages/cost/HIGHs found & fixed), and spawn **Leg 7/8** via Section 5.

### LEG 7/8 — Paid 50%-Off Batch Gemini Vision PDF Proofread & Fix Sweep: International & Ancient (`Edexcel iGCSE 4HI1` + `Cambridge CIE 0470` + `OCR J198`)
- **Assigned Model:** `gemini-4-neon-high` *(paid Batch API `gemini-4-neon` pre-authorised by user on 1 Jan 2027!)*
- **Tasks:**
  1. Build `scripts/audit_igcse_ocr_pdfs_vision.mjs` (same proven 50%-off Batch architecture, searching `public/pdfs`, `C:\Projects\historystep\public\pdfs`, and R2 fallback cache `temp_backups/igcse_ocr_vision_cache/`).
  2. Scope to **100% of core Master Textbooks & Master Pupil Workbooks** across:
     - **Edexcel iGCSE `4HI1`** (6 units: `igcse_edexcel_cold_war`, `igcse_edexcel_germany`, `igcse_edexcel_medicine`, `igcse_edexcel_usa`, `igcse_edexcel_ussr`, `igcse_edexcel_ww1`)
     - **Cambridge CIE `0470`** (5 units: `cie_20c_core`, `cie_germany`, `cie_russia`, `cie_usa`, `cie_ww1`)
     - **OCR Ancient History `J198`** (4 units: `ocr_persian_empire`, `ocr_alexander`, `ocr_foundations_of_rome`, `ocr_cleopatra`)
  3. Run `--dry-run` then live 50%-off Batch Vision audit; write Master Report to `audits/igcse_ocr_pdfs_vision/IGCSE_OCR_PRINT_VISION_PROOFREAD_MASTER.md` and mirror to `G:\My Drive\HistoryStep Exports\audits\IGCSE_OCR_PRINT_VISION_PROOFREAD_MASTER.md`.
  4. **Eyes-First Triage & Fix Sweep (`audits/igcse_ocr_pdfs_vision/IGCSE_OCR_FIX_SWEEP_LOG.md`):**
     - Eyes-First inspect EVERY flagged `HIGH`, fix **100% of genuine `HIGH`s** + quick zero-TTS layout/caption/crop/map/typo `MED` defects (`$0.00` TTS default; `<= 15` delta Studio TTS ONLY for severe factual/safeguarding errors in voiced prose).
     - Recompile affected PDFs (`0px` overflow, `pdf-parse` verified), visually verify every fixed page via `read_file` PNGs, run `audit:textbook-pure`, `audit:provenance`, `verify_images`, and delta-sync updated PDFs to Cloudflare R2 (`npm run sync:pdfs:r2`, `0` failed, `0` deletions!).
  5. **Mandatory Adversarial Red-Team Pass #7:** `invoke_subagent` (`research`, `Orchestrator (Neon)`) verifying every `HIGH` disposition, `0` school-anonymity leaks, `0` broken OCR/iGCSE exam tariffs, and clean R2 sync. Fix every valid finding.
  6. Commit cleanly on `worktree/pre-term-hardening`, update `pre_term_hardening_relay_state.md` (logging exact PDFs/pages/cost/HIGHs found & fixed), and spawn **Leg 8/8** via Section 5.

### LEG 8/8 — Final Independent Deep QA, Safe Merge to `main`, Consolidated Push, Post-Deploy Check & Completion Report
- **Assigned Model:** `gemini-4-neon-high`
- **Tasks:**
  1. **Full End-to-End Verification Inside `C:\Projects\historystep-pre-term-hardening`:**
     - `npm run audit:pre-push` (`14/14` PASS)
     - `npm run test:e2e` (`9/9` PASS)
     - `npm run audit:mobile` (`120/120` PASS)
     - `node scripts/e2e_comprehensive_click_audit.mjs` (`32/32` PASS)
     - `npm run audit:provenance` & `node scripts/audit_kdp_commercial_rights.cjs --audit-db` & `node scripts/audit_kdp_commercial_rights.cjs --scan-all-kdp`
     - `node scripts/audit_sidecar_parity.cjs`
     - Measure final `dist/` file count & GB, final Chromebook Weimar lesson transfer MB, final `lesson_renderer.js` line count, final `scripts/` count, and final Vision coverage (`100%` of all 84 units across KS1, KS2, KS3, Edexcel, AQA, CIE, Edexcel iGCSE, OCR!).
  2. **Final Adversarial Release Audit (Pass #8):** `invoke_subagent` (`research`, `Orchestrator (Neon)`) auditing the complete diff of `worktree/pre-term-hardening` vs `main` for any unintended KDP/YouTube changes, broken links, missing files, or regressions. Fix every valid finding.
  3. **Write Executive Completion Report:** Populate the top of `.agents/pre_term_hardening_relay_state.md` with a crisp before-vs-after scorecard across all 8 legs, and mirror to `G:\My Drive\HistoryStep Exports\audits\PRE_TERM_HARDENING_COMPLETION_REPORT.md`. Commit on `worktree/pre-term-hardening`.
  4. **Safe Merge to `C:\Projects\historystep` (`main`) & Single Consolidated Push:**
     - Check `git -C C:\Projects\historystep status --short` and `git -C C:\Projects\historystep log -n 5 --oneline`.
     - If `main` advanced while Legs 1–7 ran, rebase or merge `main` INTO `worktree/pre-term-hardening` first, resolve any clean conflict (preserving 100% of sibling KDP/YouTube commits on `main`!), and re-verify `npm run audit:pre-push` inside the worktree!
     - Then switch to `C:\Projects\historystep` ONLY if `git merge --no-ff worktree/pre-term-hardening` will NOT collide with any unstaged sibling files (check via `git diff --name-only main..worktree/pre-term-hardening` vs `git status --porcelain`).
       - **If zero file overlap with unstaged sibling files:** merge `worktree/pre-term-hardening` into `main`, update `.agents/task.md` cleanly (preserving any unstaged hunks!), run `npm run audit:pre-push` on `main`, and execute **ONE single `git push origin main`**.
       - **If any file overlaps an unstaged sibling file in `C:\Projects\historystep`:** DO NOT clobber or overwrite the sibling's unstaged edits! Leave `worktree/pre-term-hardening` 100% green and ready to fast-forward merge, push the branch `git push -u origin worktree/pre-term-hardening` (or hold push cleanly), and record the exact 1-command merge instruction in the Completion Report!
  5. Record final status (`✅ COMPLETE & PUSHED` or `✅ COMPLETE — READY FOR 1-COMMAND MERGE`) in `pre_term_hardening_relay_state.md` and `G:\My Drive\HistoryStep Exports\audits\PRE_TERM_HARDENING_COMPLETION_REPORT.md`.

---

## 5. Exact PowerShell 5.1 UTF-8 Handoff Snippet (Legs 1 → 8)

Each leg spawns the next leg automatically with per-leg model selection AND automatic fallback to `gemini-4-neon-high` if a specialized model alias is rejected:

```powershell
$ErrorActionPreference = 'Stop'

# Configure for the NEXT leg:
$nextLegNum   = 2  # 2, 3, 4, 5, 6, 7, or 8
$nextSlug     = "cf-20k-file-relief"
$nextTitle    = "Pre-Term Hardening Relay — Leg $nextLegNum/8: ..."
$preferredMod = "gemini-4-neon-high"   # Use "gemini-4-carbon-medium" for Leg 5, "gemini-4-neon-high" for others
$fallbackMod  = "gemini-4-neon-high"

$nextPrompt = @"
Working STRICTLY inside the isolated Git worktree C:\Projects\historystep-pre-term-hardening (branch: worktree/pre-term-hardening), execute LEG $nextLegNum/8 of the pre-authorised 8-leg Pre-Term Technical Hardening Autonomous Relay.

FIRST: Read BOTH files completely:
1. C:\Projects\historystep-pre-term-hardening\.agents\pre_term_hardening_relay_protocol.md
2. C:\Projects\historystep-pre-term-hardening\.agents\pre_term_hardening_relay_state.md

CRITICAL RULES:
- Run ALL edits, builds, audits, and git commits strictly inside C:\Projects\historystep-pre-term-hardening (NEVER modify C:\Projects\historystep until Leg 8's explicit safe-merge step).
- NEVER run git add -A, git add ., git reset --hard, or git checkout -- .
- Complete ALL tasks for LEG $nextLegNum/8, pass ALL automated gates + Mandatory Adversarial Red-Team Pass #$nextLegNum (invoke_subagent TypeName="research" Model="Orchestrator (Neon)"), fix every valid defect found, commit cleanly on worktree/pre-term-hardening, update pre_term_hardening_relay_state.md, and IMMEDIATELY spawn the next leg automatically using Section 5 (or finish the Release & Completion Report if this is Leg 8/8).
"@

$headers = @{
  'Content-Type' = 'application/json; charset=utf-8'
  'Connect-Protocol-Version' = '1'
  'x-antigravity-csrf-token' = $env:ANTIGRAVITY_CSRF_TOKEN
}

function Invoke-SpawnLeg($modelId) {
  $bodyObj = @{
    projectId = $env:ANTIGRAVITY_PROJECT_ID
    title     = $nextTitle
    model     = $modelId
    tags      = @('pre-term-hardening', 'autonomous-relay', "leg-$nextLegNum", $nextSlug)
    prompt    = @(@{ text = $nextPrompt })
  }
  $bytes = [System.Text.Encoding]::UTF8.GetBytes(($bodyObj | ConvertTo-Json -Depth 5))
  return Invoke-RestMethod -Method Post -Uri "http://$($env:ANTIGRAVITY_LS_ADDRESS)/product.v1.ConversationService/CreateConversation" -Headers $headers -Body $bytes
}

$usedModel = $preferredMod
try {
  $res = Invoke-SpawnLeg $preferredMod
} catch {
  Write-Warning "Model '$preferredMod' failed ($($_.Exception.Message)); falling back to '$fallbackMod'..."
  $usedModel = $fallbackMod
  $res = Invoke-SpawnLeg $fallbackMod
}

$newId = $res.conversation.id
$getBytes = [System.Text.Encoding]::UTF8.GetBytes((@{ conversationId = $newId } | ConvertTo-Json))
$verify = Invoke-RestMethod -Method Post -Uri "http://$($env:ANTIGRAVITY_LS_ADDRESS)/product.v1.ConversationService/GetConversation" -Headers $headers -Body $getBytes
Write-Output "SPAWNED_LEG=$nextLegNum/8 ID=$newId MODEL=$usedModel RUN_STATE=$($verify.state.runState)"
```
