# Deep Research: Redesigning the Home Dashboard for The History Revision Hub

> **Date:** 2026-12-06
> **Scope:** Wave 4 — Home Dashboard Above-the-Fold Information Architecture, Two-Tier Multi-Stage Filtering (KS2 / KS3 / GCSE across Edexcel 1HI0, AQA 8145, OCR J198), Dual-State Cold vs Returning Layout, Desktop Right Rail vs Mobile Screenful 2, and UK ICO Children's Code Safeguarding.

---

## Executive Summary

Stacking seven horizontal banners (~650px of vertical height) above the course grid currently consumes:
- **83.3%** of the usable viewport on a `1440×900` desktop monitor
- **95.6%** on a `1280×800` laptop
- **97.7%** on a `390×844` mobile phone
- **129.2%** on a compact `390×667` screen

NN/g eye-tracking research shows users spend **~57%** of page-viewing time above the fold and **74%** within the first two screenfuls (with an **84%** average engagement drop below the fold).

The optimal redesign replaces the static 7-banner stack with a **dual-state adaptive Home Dashboard**:
- **Cold Visitors:** Max **2 bands** above the course grid (`140–148px`; **17.9%–22.3%** of usable height), immediately surfacing **2.5–3.5 rows/cards** of History courses above the fold.
- **Returning Pupils:** Max **3 compact bands** (`168–188px`; **24.1%–27.6%** of usable height), leading with a compact `Continue Last Lesson` strip + `My Pinned Courses (1–6)`.

---

## Three Coordinated Architectural Changes

### 1. Two-Tier Progressive Disclosure Filter (Replacing the 11-Control Mixed Bar)
- **Tier 1 (4 mutually exclusive top-level segments):** `All · 49`, `Primary · KS2 · 12`, `Secondary · KS3 · 12`, `GCSE · 25`.
- **Tier 2 (Conditional sub-pills):**
  - Only when `KS3` is active → 3 era pills (`Medieval & Tudors`, `Empire & Industry`, `Modern World`).
  - Only when `GCSE` is active → 3 exam-board pills (`Edexcel 1HI0`, `AQA 8145`, `OCR J198 Ancient`) + right-aligned `Open GCSE Exam Hub →` link.
- **Zero tab-mixing:** Remove `GCSE Exam & Spec Hub` and `My Courses / QR` from the filter pill bar (already in Sidebar + Mobile bottom `Exam` tab; `Pin` moves to card-level `📌` toggles mirroring BBC Bitesize's *Save to My Bitesize*).
- **Ungrouped wall prevention:** In `All · 49`, group courses under lightweight stage headings (`Primary · KS2`, `Secondary · KS3`, `GCSE`).

### 2. Relocating Secondary Engagement Modules (Zero Deleted Features)
- **Desktop (`>= 1180px`):** Move secondary modules into a **300px Right Rail** (Duolingo 3-column workspace model), styled strictly as **calm native UI** (matching main-canvas hairline borders and neutral backgrounds to prevent NN/g right-rail banner blindness):
  - *Cold:* (1) Today's Painting · Audio Story, (2) Try a Quick Warm-Up (`60s Blitz`, `Gap Fill`, `1 Exam Q`).
  - *Returning:* (1) Streak & Weekly Goal, (2) Quick Warm-Ups, (3) End-of-Term Challenge (calm native card with opt-out; hidden in KS2), (4) Today's Painting · Audio Story (promoted to Slot 1 in KS2).
  - Below `1180px`, Right Rail reflows cleanly into a 2-column shelf underneath the course grid.
- **Mobile (`390×844`):** Never duplicate on Home what is already 1 tap away in the 5-tab bottom bar (`Home · Learn · Quiz · Exam · Games`). Move Quick Warm-Ups, Today's Painting Audio Story, and End-of-Term Challenge into **Screenful 2** (`665–1150px`, inside NN/g's 74% two-screenful window).
- **PWA Install Banner:** Move off top-of-page into quiet Left Sidebar footer / Sync menu, triggering only after `beforeinstallprompt` (or iOS Safari guide) and persistently remembering dismissal.

### 3. UK ICO Age Appropriate Design Code (Children's Code) Safeguards
Whenever **KS2 mode is active** (or a returning pupil's pinned courses are exclusively KS2):
- **Suppress social rankings** (hide End-of-Term Leaderboard Challenge & `#Rank` chips).
- **Suppress timed exam drills** (hide `1 Exam Q`; replace `60s Blitz` with an untimed recap quiz).
- **Replace loss-framed streak nudges** with calm progress (`★ 4 Topics Explored`).
- Keep KS2 typography `>= 16px`, touch targets `>= 44×44px`, and zero exam-board codes (`1HI0`, `8145`, `J198`).

---

## Benchmark Summary (7 Platforms)
- **Seneca Learning:** Auto-retire welcome/onboarding UI after first action; pin active subject at top of sidebar; explicit exam-board selection for GCSE.
- **Oak National Academy:** Stage first (Primary/Secondary/KS4), exam board disclosed **only** at KS4; zero promotional/streak banners.
- **Sparx Maths & Reader:** Core coursework strictly above optional XP boosts and reward summaries.
- **BBC Bitesize:** Stage-first browsing + inline card-level `Save to My Bitesize` pinning instead of top onboarding banners.
- **Duolingo:** Desktop 3-column workspace (left nav, center path, right stats rail); mobile lesson learned—avoid duplicating bottom-tab actions on Home canvas; leaderboards disabled under 13.
- **Khan Academy:** Left sidebar separates active classes/stuff/account so main canvas stays course-first.
- **Quizlet:** Returning learners open straight onto a compact `Jump back in` / `Recents` resume strip.

---

## Phased Wave 4 Rollout Plan
1. **Phase 1 — Chrome Compression & Two-Tier Progressive Filter:** Move PWA install banner to sidebar footer / conditional trigger; merge Streak + Course Count + Backup into compact utility bar; replace 11-pill filter bar with 4-segment Tier-1 + conditional Tier-2 sub-pills + inline card `📌 Pin` toggles.
2. **Phase 2 — Dual-State Returning Hub & Desktop Right Rail:** Returning-pupil detection (`pinnedCourses.length >= 1 || lastVisitedLesson !== null`) serves compact `Continue Last Lesson` + `My Courses (1–6)`; migrate Quick Warm-Ups, Today's Painting Audio Story, and calm End-of-Term Challenge to Desktop Right Rail (`>= 1180px`) and Mobile Screenful 2.
3. **Phase 3 — Age-Gated KS2 Safeguarding & Visual QA:** Enforce ICO Children's Code rules in KS2 (`activeStage === 'ks2'` or KS2-only pinned courses) and verify across `1440×900`, `1280×800`, and `390×844` (cold + returning + KS2).
