# HistoryStep — Pre-Term Technical Hardening 8-Leg Autonomous Relay State

- **Overall Status:** `🚀 ACTIVE — INITIALIZED (SPAWNING LEG 1/8)`
- **Protocol:** [pre_term_hardening_relay_protocol.md](file:///C:/Projects/historystep-pre-term-hardening/.agents/pre_term_hardening_relay_protocol.md)
- **Isolated Worktree:** `C:\Projects\historystep-pre-term-hardening`
- **Git Branch:** `worktree/pre-term-hardening` (base `main` commit `8e6b751aa`)
- **Initiating Conversation:** `a878335e-2a8b-4fec-9486-844fc253a05a`
- **User Pre-Authorisation:** `1 Jan 2027` — Full autonomous execution of all 8 legs (including optimal ordering, per-leg AI model selection, chained conversations, and paid 50%-off Batch Gemini Vision PDF sweeps in Legs 6–7).

---

## Live Before-vs-After Scorecard (Updated After Each Leg)

| Metric | Baseline (`8e6b751aa`) | Current | Target |
| :--- | :---: | :---: | :---: |
| **Missing `public/data/teacher_guidance/`** | `3` (live 404s) | *pending Leg 1* | `0` |
| **Canonical `data/` ↔ `public/data/` Drift** | `timelines:2`, `mindmaps:3`, `stage:43`, `gloss:38` | *pending Leg 1* | `0` (gated) |
| **`dist/` Cloudflare Deploy File Count** | `14,562 / 20,000` (`72.8%`) | *pending Leg 2* | `< 11,800` (`< 59%`) |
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
| **1/8** | Canonical Sidecar Sync, Missing Teacher Guidance, Dead Code & `296` Copy | `gemini-4-neon-high` | *spawning* | `QUEUED` | — | Pending Pass #1 |
| **2/8** | Cloudflare 20k-File Relief, `public/units/` Firewall & Print-HTML Eviction | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #2 |
| **3/8** | Chromebook Lesson Payload Split (`3.23 MB → < 1.5 MB`) & Lazy Loading | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #3 |
| **4/8** | `scripts/` Dependency-Safe Archival & Rights DB Commercial Schema Hardening | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #4 |
| **5/8** | Incremental Modularization of `lesson_renderer.js` + `helpers.js` (4-Audience QA) | `gemini-4-carbon-medium` | — | `PENDING` | — | Pending Pass #5 |
| **6/8** | Paid 50%-Off Batch Vision PDF Proofread & Fix Sweep: UK GCSE (`Edexcel 1HI0` + `AQA 8145`) | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #6 |
| **7/8** | Paid 50%-Off Batch Vision PDF Proofread & Fix Sweep: `Edexcel 4HI1` + `CIE 0470` + `OCR J198` | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #7 |
| **8/8** | Final Independent Deep QA, Safe Merge to `main`, Consolidated Push & Completion Report | `gemini-4-neon-high` | — | `PENDING` | — | Pending Pass #8 |

---

## Defect & Audit Log (Append Per Leg)

*(Each leg appends its exact verified metrics, defects caught & fixed by its Adversarial Red-Team Subagent, and commit SHA here before spawning the next leg.)*
