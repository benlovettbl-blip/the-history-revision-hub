# Deep Research: High-Converting UK School & Teacher Landing Pages (`/schools/`)

> **Date:** 15 December 2026  
> **Scope:** Conversion UX, cognitive load, and product-led showcase architecture for HistoryStep (`https://historystep.co.uk/schools/`), serving UK Primary (KS2), Key Stage 3, and GCSE History teachers, Heads of Department, and MAT curriculum leads.  
> **Compliance Boundary:** Zero pricing tiers, zero email/lead-capture forms, zero student data claims (`Zero GDPR` banned), zero third-party embeds (self-hosted fonts, MP4s, and PDFs only).

---

## 1. How UK Teachers Evaluate Curriculum Websites

UK classroom teachers and Heads of History operate under severe time compression—often evaluating a new site in a **3–5 minute break between lessons** or during evening planning. Across UK EdTech leaders (**Oak National Academy**, **Carousel Learning**, **Sparx**, **Seneca Learning**) and UX conversion research (**Nielsen Norman Group**, **Baymard Institute**, **CXL**), four evaluation questions decide whether a teacher clicks deeper or bounces:

1. **Curriculum & Exam-Board Fit (First 3 Seconds):**  
   Does it match the English National Curriculum (KS2/KS3) or my exact GCSE specification (**Pearson Edexcel 1HI0**, **AQA 8145**, **OCR J198**)? Generic EdTech slogans trigger immediate dismissal.
2. **Time-to-First-Resource (Zero-Gate Rule):**  
   Can I inspect a real lesson, worksheet, or textbook spread *right now* without booking a demo, filling out a form, or creating an account? Oak National Academy and Seneca convert because teachers can drill down to their exact Key Stage and unit in 1–2 clicks.
3. **Classroom & SEND Adaptability:**  
   Will this work on my school photocopier (`#000000` crisp print, realistic handwriting space) and support weaker readers/SEND pupils without creating extra differentiation prep?
4. **Workload Relief Over "Innovation" Buzzwords:**  
   Peer-to-teacher plain English (*"print a 2-page sheet for tomorrow"*, *"no student logins"*) converts far higher than corporate language (*"specification mastery framework"*).

---

## 2. Why the Previous `/schools/` Page Underperformed

An audit of both the live `HEAD` layout and the uncommitted 7-section draft revealed five concrete conversion blockers:

1. **Broken Above-the-Fold Hash Links (`navigation.js` Router Bug):**  
   The SPA `popstate` handler only permitted smooth scrolling when `window.location.hash.includes('-section')`. Clicking hero CTAs (`#schools-pedagogy`, `#schools-sample-pack`, `#schools-demos`) fell through to full route re-rendering and called `restoreSavedScrollPosition(0)`, snapping the user back to the top of the page.
2. **Repetition Across 7 Stacked Sections:**  
   The same three differentiators (*no logins*, *studio audio*, *#000000 8.5mm sheets*) appeared up to **four times** (Hero → Proof Strip → Demo Cards → Sample Cards → Classroom Strip → 4-Tier Cards), while the Key Stages were pitched **three separate times** (Hero → Why HistoryStep Stands Apart → 58-pill wall).
3. **Dead-Looking Metric Chips:**  
   Six pill badges in the hero (`58 Courses`, `2,866 Studio Blocks`, `1,770 Guided Source Tours`, etc.) visually mimicked interactive filter buttons while being inert `<span>` tags, wasting clicks and diluting the primary CTA.
4. **Hick's Law Paralysis from the Immediate 58-Pill Wall:**  
   Showing 58 full course links expanded by default at the bottom created severe visual density. Under **Hick's Law**, too many equal-weight choices slow decision-making and suppress click-through.
5. **Eager Video Poster Bandwidth Contention:**  
   Rendering three `<video>` cards without explicit dimensions (`width`/`height`) or lazy deferral risked layout shift and unnecessary poster fetches on initial mobile load.

---

## 3. Target 4-Band Product-Led Architecture ("Less Is More")

Applying **NN/g progressive disclosure**, **CXL product-led previews**, and **Modern Web Guidance** (`tabs`, `lazy-load-video-and-audio`, `search-hidden-content`):

| Band | Purpose | UX / Conversion Pattern |
| :--- | :--- | :--- |
| **1. Lean Above-the-Fold Hero** | Instant clarity & single decision | Teacher-to-teacher headline, 1-sentence scope (`58 courses / 604 lessons` across KS2, KS3, Edexcel, AQA & OCR), **zero** inert badge pills, **2 CTAs only**: `Try a Sample Pack` (`#schools-try-tomorrow`) + `Browse All 58 Courses` (Dashboard). |
| **2. Interactive Key-Stage Sample Switcher (`#schools-try-tomorrow`)** | Self-selection & immediate resource inspection | Single-row accessible `role="tablist"` (`KS2 Primary (12)`, `KS3 Years 7–9 (16)`, `GCSE Edexcel (15)`, `GCSE AQA & OCR (15)`). Merges **Sample Spreads + Key-Stage Differentiation + 4-Tier Print Booklets** into **one split preview card per stage**: real `.webp` print spread on the left, 3 stage-specific bullets + `Open Sample PDF` + `Open Live Course` + 2–3 stage print links on the right. Uses `hidden="until-found"` + `beforematch` so browser Find-in-Page still locates every stage. |
| **3. 18-Second Product Demos (`#schools-demos`) + Single Trust Strip** | Sensory proof of audio & SEND ergonomics | 3 self-hosted MP4 demos (`loading="lazy"`, `width="640" height="360"`, `preload="none"`, `IntersectionObserver` fallback) showing Studio Audio + SEND tints, Two-Voice Source Tours, and Screen-to-Print pairing, followed by **one** concise 3-item classroom strip (stated once, never repeated). |
| **4. Collapsible 58-Course Directory (`<details id="schools-directory">`) + Contact** | Full crawlability without visual bloat | Native `<details>` collapsed by default (`Browse all 58 courses & curriculum docs`) keeping all 58 course links + 3 guidance PDFs Find-in-Page searchable and SEO-indexed while cutting vertical page height by ~60%. Compact teacher-to-teacher email & Master Provenance footer below. |

---

## 4. Key Conversion Benchmarks Verified

- **Time-to-Sample Click:** Reduced from scrolling past hero + proof strip + 3 videos to **1 click above/at the first fold** for the teacher's exact Key Stage (`KS2`, `KS3`, `Edexcel`, or `AQA/OCR`).
- **Copy Volume & Repetition:** ~60% reduction in vertical scroll height; zero duplicated differentiator bullets.
- **Accessibility & Technical Standards:** Arrow-key tab navigation, WCAG 1.4.1 non-colour active tab underline (`::after` border), `scroll-margin-top: 84px` clearance below the fixed header, and `0px` horizontal overflow on `390px` mobile.


---

## 5. UK History EdTech TAM, Buyer Personas & Weekly Retention Drivers (Updated 15 Dec 2026)

### A. Total Addressable Market & Proven Price Points

| Segment | UK Market Size | Proven Price Points | Commercial Role on HistoryStep |
| :--- | :--- | :--- | :--- |
| **UK Primary Schools (KS2) — B2B** | **~16,700** state primary schools (England alone) | **£175–£350/yr** (*Keystage History* £175+VAT, *PlanBee* £349, *Kapow* £300–£500 single subject) | **Highest B2B volume & least crowded.** Almost all primary teachers are non-specialists teaching History once a week; they buy complete schemes, illustrated reading books, and subject-knowledge primers. |
| **Secondary History Depts & MATs — B2B** | **~3,400–4,100** secondary schools (80%+ in MATs) | **£150–£300/yr** (*ActiveHistory* £149, *History Resource Cupboard* £259–£299) | **Highest annual retention.** Historical Association surveys show HoDs spend tight budgets to cut Sunday-night planning/marking workload and support **ECTs & non-specialists** across KS3 + GCSE. |
| **GCSE Parents — B2C (Feb–June peak)** | **~306,759** GCSE History entries/yr (JCQ 2025) | **£5–£12/mo** (*Save My Exams*, *Seneca*, *Tassomai*) | **Large seasonal TAM, high churn & SEO competition.** Reached via HistoryStep's 604 Google-indexed lesson pages and YouTube Crams—not `/schools/`. |
| **Individual Teachers** | ~15k secondary History + primary leads | **£40–£85/yr** | **Best B2B trojan horse:** one teacher prints a sheet tomorrow → pitches their HoD/SLT for a whole-department licence. |
| **Pupils** | Millions (KS2–KS4) | **£0 direct** | Organic discovery & word-of-mouth engine pulling in parents and teachers. |

### B. Weekly Active Usage Drivers vs. "Ghost" Features

1. **What Actually Drives Renewals & Weekly Usage (Lead Here):**
   - **Ready-to-teach lessons + printable booklets:** Eliminates Sunday-night slide building across 58 KS2, KS3, and GCSE courses.
   - **Model answers, mark schemes & non-specialist Teacher Guides:** The #1 hidden retention engine—reduces marking load and gives ECTs/non-specialists instant subject primers, misconceptions, and 50-minute lesson plans.
   - **Exact exam-board & National Curriculum alignment:** Edexcel 1HI0, AQA 8145, OCR J198, KS2, and KS3.
   - **Zero-login sharing + Studio Read-Aloud:** One link straight to Google Classroom/Teams, with built-in British audio so struggling readers access the same text without bespoke worksheet prep.
   - **Brief high-authority quality proof (~8s):** Two-Voice *Armada Portrait* zoom proves depth far above generic worksheet sites.
2. **What Gets Ignored in Purchasing Decisions (Cut from `/schools/`):**
   - Easy Read / coloured page tints, Unexpected Museum, Research Labs, Spotlight mechanics, internal SOP/handbook PDFs (`Guide_03`, `Guide_04`), legal provenance copy in the contact footer, and dev/print jargon (`#000000`, `8.5mm`, `FK ≤ 12.0`, `Core KS3 Edition v2`, `word-lock`, `Cornell`, `5-Ring`, `Spec Trees`).

### C. Revised Commercial `/schools/` Blueprint (v3 — 1-Video B2B Focus)

- **Strictly B2B Teacher/HoD Focus:** Built for Primary History Leads and Secondary HoDs/ECTs.
- **Hero:** `Watch 55-Second Tour` + `Browse All 58 Courses` (replaces `Try a Sample Pack` anchor scroll).
- **Key-Stage Switcher (KS2 / KS3 / Edexcel / AQA & OCR):** Cap each tab at **3 clean clicks**:
  1. `Open Sample Booklet PDF`
  2. `Open Live Lesson`
  3. `Teacher Copy / Guide` (surfaces the ECT/non-specialist Teacher Guidance modal + model answers)
  *(Plus optional 10s audio preview; drop `More samples:` multi-link clusters and drop Gallery/Labs/Museum launcher strips.)*
- **One Featured 55-Second Commercial Walkthrough Video:**
  1. `0–12s`: Instant zero-login access across 58 KS2, KS3 & GCSE courses.
  2. `12–28s`: Weekly classroom workhorses — live lesson paired with printed KS2 illustrated textbook & photocopiable KS3/GCSE workbook (+ 5s real Studio read-aloud audio).
  3. `28–44s`: The B2B renewal engine — **Teacher Guidance** (non-specialist primer + 50-min plan), **page-matched Teacher Copy with model answers**, and **GCSE mock mark scheme / Grade 9 WAGOLL**.
  4. `44–55s`: 8-second **Two-Voice *Armada Portrait* zoom** authority proof + clean closing CTA.
- **Collapsed 58-Course Directory + Clean Peer Footer:** Lets HoDs/Primary Leads verify exact topic coverage; footer keeps only warm teacher contact + optional single *"Whole-School Course List (3p PDF)"* link.
