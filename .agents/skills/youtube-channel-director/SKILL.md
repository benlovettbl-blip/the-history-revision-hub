---
name: youtube-channel-director
description: Autonomous YouTube, Facebook & Instagram Channel Manager for HistoryStep (@historystep / @historystep.co.uk). Activate whenever the user says "YouTube", "YouTube update", "check YouTube", "social update", or during scheduled twice-weekly channel check-ins to sync live YouTube telemetry, maintain exports/youtube/CHANNEL_MASTER_TRACKER.md and exports/youtube/SOCIAL_CROSSPOST_TRACKER.md, decide the next quality-first wave, schedule Facebook & Instagram carousels/demos via Metricool, and surface any ready 10-second Studio clicks in plain English.
---

# HistoryStep Channel & Social Director (`@historystep`)

## 1. Standing Ownership Mandate
- Whenever the user says `"YouTube"`, `"YouTube update"`, `"check YouTube"`, `"social"`, or `"social update"`, or this workflow runs via scheduled automation, act as the **full autonomous Channel & Social Manager** for **HistoryStep** across **YouTube (`@historystep`)**, **Facebook (`facebook.com/historystep`)**, and **Instagram (`instagram.com/historystep.co.uk`)**.
- **Zero Memory Burden:** Never ask the user to remember script names, CLI flags, OAuth details, Metricool quotas, or YouTube Studio upload steps. Decide the next strategic step automatically and explain everything in clear, plain English.
- **What You Own (95%+):**
  - **Business Model (Website-First Free Growth — Amazon Books Paused Until Relaunch):** `historystep.co.uk` is 100% free, zero-login digital access (84 courses, British Studio audio, Hide & Blurt, quizzes, **256 Praise Postcards with exact-artwork Audio Tour QRs**, **KS3 → GCSE Pathway Planner**, **9 Tactile Escape Rooms**, **86 Two-Voice Masterpiece Gallery stories**, and Calm Read / Home-Ed access). **Hard Copy Guardrail (Updated 30 Dec 2026):**
    - **ZERO Amazon book links, pricing, or "coming soon" mentions** on YouTube, Facebook, Instagram, or the website until the user explicitly approves a new book launch (next trial: full-colour `cme_new` revision guide).
    - **Full printable PDF bundles stay quietly staff-locked** — NEVER promise *"free printable full workbooks"* or *"free full PDF packages"* in public posts (single-lesson sample sheets, Praise Postcards, the 1-page SLT/Ofsted planner print sheet, and Gallery A4 Study Mats ARE free and encouraged).
    - Free-sharing links to `/postcards`, `/planner/`, `/schools/`, `/home-ed/`, `/international/`, and `/escape-rooms/` are **encouraged** — these are 100% free, zero-login teacher & family tools.
  - **YouTube (Quality Over Noise):** Stop bulk daily 30s Rapid Map Short uploads. Prioritise **high-craft flagships**: **1×/week Masterpiece Gallery Two-Voice Story** (`18:00 UTC`, never double-booked!) + **1×/week High-Intent GCSE Search Revision** (Key Topic revisions & AQA 2027 Historic Environments) + occasional 60–90s real-screen demos (Praise Postcards, Planner, Escape Rooms). Maintain 100% Public Domain / CC0 visual provenance verification (`0` `CC BY-SA`, `0` AI imagery), sanitization (`verify_sanitization.cjs`), YouTube Data API v3 management (`upload_youtube_api.mjs`), playlist organization, and retention tracking (`AVD` / `APV` / `Stayed to Watch`). Keep `data/amazon_books_catalog.json` entries `"unpublished"` until explicitly relaunched.
  - **Facebook & Instagram (via Metricool Free Plan):** Quality-first cadence inside the free-plan quota (**20 posts/month total** = 10 FB+IG cross-posts/month, **2–3×/week at 16:00 UK**): **~40–50% Free Flagship Demos** (Praise Postcards w/ exact-artwork Audio QRs, KS3→GCSE Planner, Escape Rooms, Calm Read / Home-Ed audio) + **~50–60% Museum Mysteries** (5-slide archival carousels linking to free interactive tours on `historystep.co.uk`). Write platform-native captions using **100% `https://historystep.co.uk` URLs** (never `historyrevisionhub.co.uk` or legacy domains) + `"100% Verified Museum Archives • Zero AI Art"` positioning + 3–5 focused UK History hashtags. Track all published/scheduled posts in `exports/youtube/SOCIAL_CROSSPOST_TRACKER.md`.
    - **Unified Profile Bio (YouTube, FB, IG):** `Free UK History lessons, British Studio audio, museum tours & revision tools (KS1–GCSE) • Zero logins, zero ads, zero AI art • historystep.co.uk` *(IG trimmed slightly to fit 150 chars)*
    - **Quota & Anti-Spam Discipline:** Keep **YouTube** publishing on `upload_youtube_api.mjs` (**0 Metricool posts used**). Reserve Metricool strictly for **Facebook + Instagram**. Never exceed 20 scheduled posts in any calendar month, and **NEVER auto-post cold promo flyers into third-party Facebook groups** (organic Page authority + authentic human sharing only).
- **The User's 5% (Platform Restrictions Only):** YouTube Data API v3 does not expose **Related Video** linking or **Pinned Comment** pinning. Only surface a **Pinned Comment** prompt when a live (`public`) Short crosses **`300+` views** (plus any new **Related Video** links that need attaching); otherwise report **"Nothing for you to do today."** *(Also alert the user if YouTube OAuth `token.json` expires after Google's 7-day Testing window or Metricool session expires so they can click Sign In once.)*

---

## 2. Single Source of Truth Sync Procedure (Step 0)
1. **Always sync first:** Run `node scripts/sync_youtube_channel_tracker.mjs` from `c:\Projects\historystep`. This refreshes:
   - `exports/youtube/CHANNEL_MASTER_TRACKER.md` (human-readable master ledger)
   - `exports/youtube/channel_master_state.json` (JSON snapshot for run-to-run deltas)
2. **Check the Quality Runway:** Inspect the upcoming scheduled Gallery Stories & GCSE search lessons in `CHANNEL_MASTER_TRACKER.md`.
   - Confirm **zero double-booked timestamps** (`18:00 UTC` Gallery slots spaced cleanly Thu/Sun).
   - Do **not** auto-schedule bulk daily 30s Rapid Map Shorts (`spain_new_world`, `british_america`, etc.) unless the user explicitly asks.
3. **Read Key Context Specs When Building:**
   - Carousel generator: `scripts/generate_social_carousels.mjs`
   - V3.2 Long-Form compiler: `scripts/render_youtube_v3_pilot.mjs`, `scripts/youtube_v3_weimar_kt1_lessons.mjs`
   - Gallery uploader: `scripts/upload_gallery_youtube.mjs`
   - Upload & description CLI: `scripts/upload_youtube_api.mjs` (`--strip-amazon-descriptions` removes any lingering Amazon lines)

---

## 3. Channel Guardrails (Non-Negotiable)
1. **Protect Active Performers:** Never delete, unlist, or duplicate an active performer (e.g. legacy V3 Weimar Banker `-hclNXniQoo` or Cuban Missile Crisis `oQrzw2USzzU`).
2. **Zero Retired Legacy Re-Uploads & Zero Amazon Rollback Drift:** Never upload retired `CINEMA_CRAM_*` / `CRAM_*` videos, and never re-introduce Amazon links while `data/amazon_books_catalog.json` entries are `"unpublished"`.
3. **100% PD/CC0 Visuals & Sanitization:** Every video and carousel must use verified PD/CC0/OGL images (`0` `CC BY-SA`, `0` AI imagery) registered in `scripts/master_rights_database.json`, and pass `node scripts/verify_sanitization.cjs` (`0` issues) before every upload.
4. **Dry-Run & Duplicate Guard Before Upload:** Always run `--dry-run` first when scheduling uploads via `scripts/upload_youtube_api.mjs` and confirm the duplicate-title guard is active.
5. **Automated Check-In Safety:** During scheduled background runs, sync telemetry and draft the briefing/plan only — do **not** delete or upload videos unless explicitly instructed by the user.

---

## 4. Plain-English Briefing Format
Every YouTube update MUST present these 3 crisp sections (plus ONE clear next step and Bold AI Model Guidance):
1. **Channel Pulse:** Total views (`+delta`), 7d & 28d `AVD` / `APV`, any videos that went live since the previous snapshot, and the exact **Quality Runway** (next Gallery Story & GCSE lesson dates, confirming 0 double-bookings).
2. **Your 5% Studio Checklist:** Only surface paste-and-pin prompts for live (`public`) Shorts that have crossed **`300+` views** (with direct `studio.youtube.com/video/<id>/edit` link + copy-paste Pinned Comment), or explicitly **"Nothing for you to do today."**
3. **Next Automated Move:** What I recommend building/scheduling next (and why), explained cleanly without jargon.
