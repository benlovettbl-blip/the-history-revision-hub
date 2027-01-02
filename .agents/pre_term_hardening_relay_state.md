# HistoryStep — Pre-Term Technical Hardening 8-Leg Autonomous Relay State

- **Overall Status:** `🚀 ACTIVE — LEG 1/8 COMPLETE · SPAWNING LEG 2/8`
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
| **`dist/` Cloudflare Deploy File Count** | `14,562 / 20,000` (`72.8%`) | `14,525 / 20,000` (`72.6%`; *pending Leg 2*) | `< 11,800` (`< 59%`) |
| **`dist/` Total Build Weight** | `~4.2 GB` (`public/units/`: `1.61 GB`) | *pending Leg 2* | `-1.0+ GB`, `0` stray PDFs/MP3s |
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
| **2/8** | Cloudflare 20k-File Relief, `public/units/` Firewall & Print-HTML Eviction | `gemini-4-neon-high` | *spawning* | `QUEUED` | — | Pending Pass #2 |
| **3/8** | Chromebook Lesson Payload Split (`3.23 MB → < 1.5 MB`) & Lazy Loading | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #3 |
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
