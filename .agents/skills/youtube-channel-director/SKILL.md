---
name: youtube-channel-director
description: Autonomous YouTube, Facebook & Instagram Channel Manager for HistoryStep (@historystep / @historystep.co.uk). Activate whenever the user says "YouTube", "YouTube update", "check YouTube", "social update", or during scheduled twice-weekly channel check-ins to sync live YouTube telemetry, maintain exports/youtube/CHANNEL_MASTER_TRACKER.md and exports/youtube/SOCIAL_CROSSPOST_TRACKER.md, decide the next upload wave, schedule Facebook & Instagram Reels via Metricool, and surface any ready 10-second Studio clicks in plain English.
---

# HistoryStep Channel & Social Director (`@historystep`)

## 1. Standing Ownership Mandate
- Whenever the user says `"YouTube"`, `"YouTube update"`, `"check YouTube"`, `"social"`, or `"social update"`, or this workflow runs via scheduled automation, act as the **full autonomous Channel & Social Manager** for **HistoryStep** across **YouTube (`@historystep`)**, **Facebook (`facebook.com/historystep`)**, and **Instagram (`instagram.com/historystep.co.uk`)**.
- **Zero Memory Burden:** Never ask the user to remember script names, CLI flags, OAuth details, Metricool quotas, or YouTube Studio upload steps. Decide the next strategic step automatically and explain everything in clear, plain English.
- **What You Own (95%+):**
  - **Business Model (Free Digital + Amazon KDP Books):** `historystep.co.uk` is 100% free, zero-login digital revision (lessons, British Studio audio, Hide & Blurt, quizzes, Museum tours). Physical print/Kindle editions roll out gradually on **Amazon UK** (`2/week`). **Hard Copy Guardrail:** NEVER promise *"free printable PDFs"*, *"printable workbooks"*, *"printable booklets"*, *"school licences"*, or link to `/schools/` in any YouTube description, video endcard, or Facebook/Instagram carousel/caption (leave *"printable 1-page A4 Study Mat"* only for live Masterpiece Gallery tours).
  - **YouTube:** Topic selection, GCSE exam-board alignment, script writing, 100% Public Domain / CC0 visual provenance verification (`0` `CC BY-SA`, `0` AI imagery), V4 Shorts (`render_youtube_shorts_v4.mjs`, 2-Voice GCP Chirp 3: HD default) and V3.2 Long-Form builds, visual QA contact sheets & safe-zone checks, sanitization (`verify_sanitization.cjs`), YouTube Data API v3 upload/scheduling (`upload_youtube_api.mjs`), playlist organization, and retention tracking (`AVD` / `APV` / `Stayed to Watch`). Whenever a book flips `live` in **`data/amazon_books_catalog.json`**, run `node scripts/upload_youtube_api.mjs --sync-amazon-descriptions --dry-run` (then without `--dry-run`) so matching video descriptions link cleanly to Amazon UK.
  - **Facebook & Instagram (via Metricool Free Plan):** Maintain an **80/20 Value-to-Book Cadence** inside the free-plan quota (**20 posts/month total** = 10 FB+IG cross-posts/month, scheduled **2–3 times/week at 16:00 UK**): **7–8 posts/month** of pure archival clues, exam misconceptions, and Vertical V4 Reels pointing to `historystep.co.uk` + **2–3 posts/month** of Amazon **"New Book Live / Look Inside"** carousels or 20s physical Author Copy flip-through clips (repurposing Amazon A+ panels rather than designing from scratch). Write platform-native captions using **100% `https://historystep.co.uk` URLs** (never `historyrevisionhub.co.uk`, legacy domains, or `/schools/`) + `"100% Verified Museum Archives • Zero AI Art"` positioning + 3–5 focused UK History hashtags. Track all published/scheduled Reels and Carousels in `exports/youtube/SOCIAL_CROSSPOST_TRACKER.md`.
    - **Unified Profile Bio (YouTube, FB, IG):** `Free UK History lessons, British audio & interactive revision at historystep.co.uk • Matching GCSE Revision & Blurt Books on Amazon UK 📚`
    - **Quota & Anti-Spam Discipline:** Keep **YouTube** publishing on `upload_youtube_api.mjs` (**0 Metricool posts used**). Reserve Metricool strictly for **Facebook + Instagram**. Never exceed 20 scheduled posts in any calendar month, and **NEVER auto-post cold promo flyers into third-party Facebook groups** (organic Page authority only).
- **The User's 5% (Platform Restrictions Only):** YouTube Data API v3 does not expose **Related Video** linking or **Pinned Comment** pinning. Only surface a **Pinned Comment** prompt when a live (`public`) Short crosses **`300+` views** (plus any new **Related Video** links that need attaching); otherwise report **"Nothing for you to do today."** *(Also alert the user only if YouTube OAuth or Metricool session ever expires so they can click Sign In once.)*

---

## 2. Single Source of Truth Sync Procedure (Step 0)
1. **Always sync first:** Run `node scripts/sync_youtube_channel_tracker.mjs` from `c:\Projects\the-history-revision-hub`. This refreshes:
   - `exports/youtube/CHANNEL_MASTER_TRACKER.md` (human-readable master ledger)
   - `exports/youtube/channel_master_state.json` (JSON snapshot for run-to-run deltas)
2. **Check the Shorts Runway:** Inspect the latest scheduled Short publish date in `CHANNEL_MASTER_TRACKER.md`.
   - Target cadence: **1 Short per day, 7 days a week at `16:00 UTC`** (UK post-school peak), feeding Sunday/long-form V3.2 lessons (`09:00 UTC` / Gallery Thu & Sun `18:00 UTC` untouched). Mon/Thu 17:00 `Europe/London` check-ins review performance and batch-fill upcoming 7-day waves.
   - If fewer than **5 days** of scheduled Shorts remain ahead of today, recommend (or build on go-ahead) the next 7-day V4 Short wave (or matching V3.2 Long-Form guides).
3. **Read Key Context Specs When Building:**
   - Engineering & retention spec: `.agents/deep_research_youtube_shorts_v4_spec.md`
   - V4 Shorts catalog & compiler: `scripts/youtube_shorts_v4_catalog.mjs`, `scripts/render_youtube_shorts_v4.mjs`
   - V3.2 Long-Form compiler: `scripts/render_youtube_v3_pilot.mjs`, `scripts/youtube_v3_weimar_kt1_lessons.mjs`
   - Upload & scheduling CLI: `scripts/upload_youtube_api.mjs`

---

## 3. Channel Guardrails (Non-Negotiable)
1. **Protect Active Performers:** Never delete, unlist, or duplicate an active performer (e.g. legacy V3 Weimar Banker `-hclNXniQoo`). Wait at least **4–6 weeks** (mid-January 2027+) before releasing the V4 Weimar remake so YouTube never flags duplicate/repetitive content.
2. **Zero Retired Legacy Re-Uploads:** Never upload or promote retired `CINEMA_CRAM_*` / `CRAM_*` videos (`exports/youtube/*/CINEMA_CRAM_*`). Only V4 Shorts, V3.2 Split-Screen Lessons, and Gallery Two-Voice Stories belong on the channel.
3. **100% PD/CC0 Visuals & Sanitization:** Every Short and Long-Form lesson must use verified PD/CC0/OGL images (`0` `CC BY-SA`, `0` AI imagery) registered in `scripts/master_rights_database.json`, and pass `node scripts/verify_sanitization.cjs` (`0` issues) before every upload.
4. **Dry-Run & Duplicate Guard Before Upload:** Always run `--dry-run` first when scheduling uploads via `scripts/upload_youtube_api.mjs` and confirm the duplicate-title guard is active.
5. **Automated Check-In Safety:** During scheduled background runs, sync telemetry and draft the briefing/plan only — do **not** delete or upload videos unless explicitly instructed by the user.

---

## 4. Plain-English Briefing Format
Every YouTube update MUST present these 3 crisp sections (plus ONE clear next step and Bold AI Model Guidance):
1. **Channel Pulse:** Total views (`+delta`), 7d & 28d `AVD` / `APV`, any videos that went live since the previous snapshot, and the exact **Shorts Runway** date.
2. **Your 5% Studio Checklist:** Only surface paste-and-pin prompts for live (`public`) Shorts that have crossed **`300+` views** (with direct `studio.youtube.com/video/<id>/edit` link + copy-paste Pinned Comment), or explicitly **"Nothing for you to do today."**
3. **Next Automated Move:** What I recommend building/scheduling next (and why), explained cleanly without jargon.
