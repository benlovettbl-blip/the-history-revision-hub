# HistoryStep — Pre-Term Technical Hardening 8-Leg Autonomous Relay State

- **Overall Status:** `🚀 ACTIVE — LEG 2/8 COMPLETE · SPAWNING LEG 3/8`
- **Protocol:** [pre_term_hardening_relay_protocol.md](file:///C:/Projects/historystep-pre-term-hardening/.agents/pre_term_hardening_relay_protocol.md)
- **Isolated Worktree:** `C:\Projects\historystep-pre-term-hardening`
- **Git Branch:** `worktree/pre-term-hardening` (base `main` commit `8e6b751aa`)
- **Initiating Conversation:** `a878335e-2a8b-4fec-9486-844fc253a05a`
- **User Pre-Authorisation:** `1 Jan 2027` — Full autonomous execution of all 8 legs (including optimal ordering, per-leg AI model selection, chained conversations, and paid 50%-off Batch Gemini Vision PDF sweeps in Legs 6–7).

---

## Live Before-vs-After Scorecard (Updated After Each Leg)

| Metric | Baseline (`8e6b751aa`) | Current | Target |
| :--- | :---: | :---: | :---: |
| **Missing `public/data/teacher_guidance/`** | `3` (live 404s) | **`0`** (`72/72` byte-identical + `cme_new` v8 synced) | `0` |
| **Canonical `data/` ↔ `public/data/` Drift** | `timelines:2`, `mindmaps:3`, `stage:43`, `gloss:38` | **`0`** (`audit:sidecar-parity` gated in `audit:pre-push`: `tg:72/72`, `tl:84/84`, `mm:78/78`, `sa:78/78`, `st:43/43`, `gl:84` canon/`46` verified) | `0` (gated) |
| **`dist/` Cloudflare Deploy File Count** | `14,562 / 20,000` (`72.8%`) | **`11,204 / 20,000` (`56.0%`, `-3,358` files)** | `< 11,800` (`< 59%`) |
| **`dist/` Total Build Weight** | `~4.2 GB` (`public/units/`: `1.61 GB`) | **`2.72 GiB` / `2,785.3 MB` (`-1.39 GB`; `dist/units/`: `491 MB`; `0` stray PDFs/MP3s)** | `-1.0+ GB`, `0` stray PDFs/MP3s |
| **Chromebook GCSE Weimar Lesson Transfer** | `3.23 MB` (`1.98 MB` mobile) | *pending Leg 3* | `< 1.5 MB` (`< 1.0 MB` mobile) |
| **`scripts/` Top-Level JS / Bloat** | `1,305` JS · `516 MB` (`336 MB` PNGs) | *pending Leg 4* | Archived cleanly, `.gitignore` locked |
| **Rights DB Hard Blocks (`STOCK` / `UNREC`)** | `4` Stock · `36` Unrec · `223` Schema · `48` 3D | *pending Leg 4* | `0` Stock · `0` Unrec · `100%` tagged |
| **`lesson_renderer.js` + `helpers.js` Size** | `10,200` + `9,301` lines (`1.025 MB`) | *pending Leg 5* | Modularized into `src/engine/lesson/*` |
| **Vision PDF Proofread Board Coverage** | KS1, KS2, KS3, Flagship 32, 5 KDP | *pending Legs 6–7* | **100% of all 84 units** (`0` verified HIGHs) |

---

## 8-Leg Relay Progress Table

| Leg | Scope | Model | Conversation ID | Status | Commit | Adversarial Pass |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| **1/8** | Canonical Sidecar Sync, Missing Teacher Guidance, Dead Code & `296` Copy | `gemini-4-neon-high` | `6327b1a2-a63e-4379-8c2d-7fa987580b3f` | `✅ COMPLETE` | `d8cd85dbd` | ✅ Pass #1 (`6b2948a9-9271-4535-a999-122ac2433214`, 3/3 fixed) |
| **2/8** | Cloudflare 20k-File Relief, `public/units/` Firewall & Print-HTML Eviction | `gemini-4-neon-high` | `970e005b-cbfe-48f0-a363-5f1662094526` | `✅ COMPLETE` | `18df63b96` | ✅ Pass #2 (`f487b672-2378-44be-b2ff-d41697b5c18c`, 11/11 fixed) |
| **3/8** | Chromebook Lesson Payload Split (`3.23 MB → < 1.5 MB`) & Lazy Loading | `gemini-4-neon-high` | *spawning* | `QUEUED` | — | Pending Pass #3 |
| **4/8** | `scripts/` Dependency-Safe Archival & Rights DB Commercial Schema Hardening | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #4 |
| **5/8** | Incremental Modularization of `lesson_renderer.js` + `helpers.js` (4-Audience QA) | `gemini-4-carbon-medium` | — | `PENDING` | — | Pending Pass #5 |
| **6/8** | Paid 50%-Off Batch Vision PDF Proofread & Fix Sweep: UK GCSE (`Edexcel 1HI0` + `AQA 8145`) | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #6 |
| **7/8** | Paid 50%-Off Batch Vision PDF Proofread & Fix Sweep: `Edexcel 4HI1` + `CIE 0470` + `OCR J198` | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #7 |
| **8/8** | Final Independent Deep QA, Safe Merge to `main`, Consolidated Push & Completion Report | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #8 |

---

## Defect & Audit Log (Append Per Leg)

*(Each leg appends its exact verified metrics, defects caught & fixed by its Adversarial Red-Team Subagent, and commit SHA here before spawning the next leg.)*

### LEG 1/8 — Canonical Sidecar Sync, Missing Teacher Guidance, Dead Code & Copy Hygiene (`d8cd85dbd`)
- **Conversation ID:** `6327b1a2-a63e-4379-8c2d-7fa987580b3f` · **Adversarial Pass #1:** `6b2948a9-9271-4535-a999-122ac2433214` (`research`, `Orchestrator (Neon)`)
- **Verified Changes:**
  - Mirrored 3 missing `data/teacher_guidance/{great_war_part2,medieval_england,monarchy_religion_power}.json` + 1 stale `cme_new.json` (`ac63d7076` v8) → `public/data/teacher_guidance/` (**72/72** non-KS2 byte-identical).
  - Mirrored 2 reverse-orphan `timelines` (`medieval_lives_and_wars`, `pre_1066_britain`) → `data/timelines/` (**84/84** byte-identical) and 3 reverse-orphan `mindmaps` (`ks3_local_history_detective`, `medieval_lives_and_wars`, `pre_1066_britain`) → `data/mindmaps/` (**78/78** non-KS1 byte-identical).
  - Mirrored 43 missing + 4 stale (`igcse_edexcel_medicine`, `igcse_edexcel_ww1`, `maos_china`, `russia_soviet_union`) `public/data/stage_answers/*.json` → `data/stage_answers/` (**78/78** byte-identical) and updated `scripts/sync_spotlight_stage_answers.cjs` to maintain `data/stage_answers/` automatically.
  - Synced stale `data/glossary/cme_new.json` → `public/data/glossary/cme_new.json` (**84/84** canonical `data/glossary/`, **46/46** verified byte-identical non-runtime legacy subset in `public/data/glossary/`, adding `0` unnecessary files to `dist/`).
  - Added read-only gate `scripts/audit_sidecar_parity.cjs` wired into `package.json` (`audit:sidecar-parity` + `audit:pre-push`).
  - Deleted dead `src/engine/workbook_timeline_data.js` (`488 KB`, `9,932` lines) and cleaned stale references in `vite.config.js` and `.agents/skills/new-unit-master-engine/SKILL.md` (`0` remaining references repo-wide).
  - Verified live web copy (`src/`, `index.html`, `public/postcards.html`, `public/praise-postcards/`) already at **296** Praise Postcards; updated stale `256`→`296` / `30`→`35` packs / `86`→`101` Gallery stories / `66`→`84` units in `scripts/generate_social_carousels.mjs`. *(Note for Leg 8: gitignored `C:\Projects\historystep\exports\youtube\SOCIAL_CROSSPOST_TRACKER.md` still has 3 stale `256` mentions — intentionally left untouched in Legs 1–7 to preserve 100% worktree containment; update during Leg 8 final merge.)*
- **Automated & Browser Gates:** `npm run audit:spotlight` PASS; `npm run audit:pre-push` **15/15 PASS** (`dist/` `14,525 / 20,000` files, `0` files ≥ 25 MiB, all chunks < 500 kB); `npm run test:e2e` **9/9 PASS**; Headless Chromium Teacher Guidance modal check on `medieval_england`, `monarchy_religion_power`, `great_war_part2`, and `cme_new` **4/4 PASS** (HTTP `200`, `0` 404s, `0` page errors, Misconceptions tab verified, `cme_new` v8 text confirmed).
- **Adversarial Red-Team Pass #1 Defects Found & Fixed (`3/3`):**
  1. `scripts/sync_spotlight_stage_answers.cjs`: Zero-update runs (`updatedCount === 0`) skipped syncing missing/drifted `data/stage_answers/<unit>.json`. Fixed to byte-sync `ansPath` → `dataMirrorPath` whenever `!auditOnly`.
  2. `scripts/generate_social_carousels.mjs`: Missed stale `86` Masterpiece Gallery stories & `66` mapped units in Carousels 04 & 07. Updated to live verified `101` stories / `84` units.
  3. `scripts/audit_sidecar_parity.cjs`: Hardened unit discovery (fail on corrupted root JSON + assert `> 0`), added stray non-JSON/subdir detection across all 6 sidecar folders, derived required `43/43` `spec_trees` units dynamically from `data/specifications/spec_unit_registry.json`, and added explicit JSON validation on public mirrors. Re-verified `npm run audit:pre-push` **15/15 PASS** after all fixes.

### LEG 2/8 — Cloudflare Pages 20,000-File Relief, `public/units/` Firewall & Dead Print-HTML Eviction (`18df63b96`)
- **Conversation ID:** `970e005b-cbfe-48f0-a363-5f1662094526` · **Adversarial Pass #2:** `f487b672-2378-44be-b2ff-d41697b5c18c` (`research`, `Orchestrator (Neon)`)
- **Measured `dist/` Gains:**
  - **File Count:** `14,562` baseline (`14,525` post-Leg 1) → **`11,204 / 20,000` (`56.0%`, `-3,358` files / `-23.1%`)** — beats `< 11,800` target by `596` files.
  - **Build Weight:** `4,171.7 MB` (`~4.17 GB`) → **`2,785.3 MB` (`2.72 GiB`, `-1,386.4 MB` / `-1.39 GB`)** — beats `> 1 GB` reduction target.
- **Verified Changes:**
  - **781 100%-repo-unreferenced stray/scratch/duplicate files evicted (`406.9 MB`):** `25` stray PDFs in `public/units/` (`65.5 MB`), `15` stray MP3s in `public/units/` (`27.2 MB`), `21` stray MP3s in `public/assets/` (`27.0 MB`), `303` QA preview PNGs in `public/units/` (`153.8 MB`), `47` scratch debug/preview PNGs in `public/images/` (`17.0 MB`), `29` exact SHA-256 duplicate orphans in `public/images/` (`6.0 MB`), `209` unreferenced legacy 2025 files in `public/assets/` (`79.4 MB`), and `132` unreferenced legacy files in `public/units/*/assets/` (`31.0 MB`). Read-only orphan scan logged `279` remaining unreferenced non-scratch historical files in `public/images/` preserved on disk (excluded from `dist/` unless live-referenced).
  - **Updated `scripts/build_verified_manifest.cjs` & regenerated `src/verified_pdf_manifest.js` (`2,785` verified PDFs, `0` `/units/*.pdf`, `0` `/docs/*.pdf`)**; retired `scripts/sync_all_unit_workbook_mirrors.cjs` so duplicate PDFs can never be mirrored back into `public/units/`.
  - **Strict Live-Web Allowlist in `vite.config.js` (`selectivePublicCopyPlugin()`):** Dynamically parses all `173` live Flipbook editions from `src/digital_textbook_reader.js` (`TEXTBOOK_CATALOG`, hard-fails if anchors move or 0 parsed), scans live web asset references across `src/`, `data/`, `public/data/` (excluding text-only `master_rights_register.json`), `index.html`, `style.css`, and allowlisted HTMLs, and copies ONLY live `visual_sheets/*.html` (`805`), `retrieval_answers.html` (`78`), `173` live Flipbooks, `77` KS2 public single-lesson `worksheets/*.html`, `8` explicit live HTMLs (`4` HE `*_answers.html`, `usa/revision_worksheet_civil_rights.html`, `3` `eee_workbook_minimock_kt*.html`), and live-referenced media into `dist/`. Blocks all print-compiler intermediate HTMLs (workbooks, mark schemes, SOWs, mocks, quiz packs, literary companions, `site_packs`, `printables`), legacy `data.js`/`data.json`, `scheme_of_work.html`, `docs/History_Curriculum_QA_Checklist_and_KS3_Roadmap.pdf`, `images/*_pages/`, `data/glossary/`, and `224` unused retired callsigns (keeping ONLY the `5` live portrait `.jpg`s in `dist/images/callsigns/`).
  - **Permanent Strict-Allowlist Firewall Gate in `scripts/verify_cloudflare_and_seo.mjs`:** Hard-fails on any non-allowlisted HTML/PDF/MP3/legacy file in `dist/units/`, any MP3 in `dist/assets/`, exposed `scheme_of_work.html`/`docs/*`/`source_visual_verification_gallery.html`, missing live Flipbook editions, or `> 10` / non-JPG files in `dist/images/callsigns/`.
  - **Zero-404 Live Consumer Routing (`src/`):** Updated `src/engine/hero_launchpad.js`, `src/engine/teacher_guidance_modal.js`, `src/engine/lesson_renderer.js`, `src/engine/ks2_guidance.js`, `src/guided_reading.js`, `src/marking_bank.js`, `src/views.js`, `src/exam_practice_zone.js`, `src/department_portal.js`, and `public/units/eee/eee_workbook_minimock_kt[123].html` so every workbook, SOW, retrieval companion, literary anthology, mock paper, and mark scheme routes cleanly to verified Cloudflare R2 PDFs (`https://media.historystep.co.uk/pdfs/...`, live HTTP `200` verified).
- **Automated & Browser Gates:** `npm run audit:pre-push` **15/15 PASS** (`audit:links` `0` broken, `audit:seo` strict firewall PASS); `npm run audit:provenance` **PASS** (`7,526` media assets, `0` 404s, `0` AI, `0` violations); `node scripts/verify_images.cjs` **PASS**; `npm run test:e2e` **9/9 PASS**; `node scripts/e2e_comprehensive_click_audit.mjs` **32/32 PASS** (`488` real clicks, `84/84` course hubs `0` 404s / `0` JS errors); `19/19` Firewall HTTP 404/200 assertions + `8` Chromium route spot-checks (Flipbooks, Visual Story Sheets, GCSE Weimar, KS2 Ancient Egypt, Global Museum, EEE Mini-Mock) **0 HTTP 404s / 0 JS errors**.
- **Adversarial Red-Team Pass #2 Defects Found & Fixed (`11/11`):**
  1. **C1 (`vite.config.js`, `verify_cloudflare_and_seo.mjs`):** 5 live portrait `.jpg`s in `public/images/callsigns/` (`imhotep-of-memphis.jpg`, `the-venerable-bede.jpg`, `lech-walesa.jpg`, `ibn-battuta.jpg`, `stephen-langton.jpg` — 11 live refs incl. Praise Postcards & Source Tours) were excluded by `DIST_SKIP_EXACT_PATHS`. Fixed by removing `'images/callsigns'` from skip list and excluding text-only `master_rights_register.json` from `buildLiveWebAssetIndex` so ONLY the 5 live portrait `.jpg`s deploy (`224` unused retired callsigns still excluded).
  2. **C2 (`src/exam_practice_zone.js`):** Missed in first pass (120 broken mock/mark-scheme HTML links + missing `isStaffModeActive()` gate). Fixed with R2 PDF mock resolution, leading `/` normalization, malformed `.pdf_mark_scheme.html` guard, and `isStaffModeActive()` gate.
  3. **C3 (`src/views.js` + `eee_workbook_minimock_kt[123].html`):** Fixed 20 broken `hasSeparateBooklets` buttons on `crime_punishment`/`migrants_britain`/`warfare_british_society` (now gated on `isVerifiedPdf` for both Q & Sources PDFs), fixed 6 EEE minimock mark-scheme links + 3 internal links inside `eee_workbook_minimock_kt[123].html` to verified `/pdfs/eee_pupil_workbook_KT[123]_markscheme.pdf`, and fixed malformed `aqa_conflict_asia_mastery_pack_FULL.pdf_mark_scheme.html` R2 404.
  4. **H1 (`src/engine/ks2_guidance.js`):** Fixed cross-origin `DOMException: SecurityError` on `#printIframeBtn` when viewing Master Workbook PDF (`window.open(fullWorkbookPdf, '_blank', 'noopener')`).
  5. **H2 (`vite.config.js`, `verify_cloudflare_and_seo.mjs`, `build_verified_manifest.cjs`):** Excluded root `dist/scheme_of_work.html` and `dist/docs/History_Curriculum_QA_Checklist_and_KS3_Roadmap.pdf` and added hard firewall assertions.
  6. **H3 (`src/department_portal.js:1836`):** Redirected Staff Visual Source Studio card from excluded `/source_visual_verification_gallery.html` (404) to live `/museum/`.
  7. **M1 (`vite.config.js`, `verify_cloudflare_and_seo.mjs`):** Hard-fail on missing `TEXTBOOK_CATALOG` anchors / 0 parsed Flipbooks, and upgraded `verify_cloudflare_and_seo.mjs` `dist/units/` HTML guard from filename denylist to strict allowlist.
  8. **M2 (`src/engine/hero_launchpad.js`):** Eliminated duplicate identical `Open PDF` + `PDF ↓` buttons on booklet cards and unified `onDrawerEditionSelect` `isVerifiedPdf`/`optionalBadge` checks.
  9. **M3 (`src/views.js`):** Eliminated duplicate identical `20p Complete Pack` + `Interactive` buttons on PDF-backed `hasSeparateBooklets` mocks.
  10. **M4 (`vite.config.js`):** Expanded `buildLiveWebAssetIndex` token scanner to support filenames with spaces, apostrophes, parentheses, and non-ASCII characters.
  11. **L1 (`scripts/sync_all_unit_workbook_mirrors.cjs`):** Retired legacy mirror script with deprecation guard so duplicate PDFs cannot be re-copied into `public/units/`. *(Pre-existing L2 items verified not introduced by Leg 2.)*
