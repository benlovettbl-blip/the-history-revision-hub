# Deep Research Report: A Global "The Library" & Across-Time Hubs on HistoryStep

**Date:** 19 December 2026  
**Scope:** Evaluating whether HistoryStep should build a global **The Library** (Stories & Voices Through Time) and, later, **People Through Time**, as cross-period resource discovery hubs alongside **The Museum** — plus a candid red-team critique of bloat, safeguarding, and teacher-adoption risks.  
**Tone:** Evidence-grounded, non-sycophantic, decision-ready.

---

## 1. Executive Verdict — Conditional Go (**8.5 / 10**)

Building **The Library** as a lightweight global discovery view over HistoryStep’s existing Literary Companions is a **strong idea** — *not* because "every app needs a library", but because of two unusually concrete facts:

1. **Zero new content authoring required.** Every single KS2 and KS3 unit (`28/28`) already has complete, Studio-voiced, audited Literary Companions (`173` stories) and compiled Anthology PDFs live on Cloudflare R2 (`28/28`). Right now, those assets are buried 2–3 clicks deep inside individual courses — even you weren’t certain which units had them.
2. **Sharp market whitespace vs. TES and Oak National Academy.** UK history teachers rarely want to adopt an entire stranger’s 6-week scheme of work overnight. What they *do* grab at 7:45am is a **5-minute, zero-login, print-and-audio-ready artefact** that slots into their existing lesson.

**However, this is strictly a *Conditional Go*.** If implemented lazily as a flat wall of 173 cards, an extra unpruned sidebar link, or a simultaneous two-hub build ("Library + People Through Time" together), it will **bloat the app, slow teacher scanning, and risk a KS2 safeguarding leak.** Follow the 5 guardrails in Section 4 before writing a line of UI.

---

## 2. Live HistoryStep Asset Audit (Verified 19 Dec 2026)

Every figure below was measured directly from the repository (`audit_literary_companions.cjs`, `public/data/database_index.json`, `data/*.json`, and `data/r2_pdfs_sync_manifest.json`).

| Pillar / Asset | Live Count | Current Discoverability | Weight / Technical Cost |
| :--- | :--- | :--- | :--- |
| **Literary Companion Stories** (KS2 `12` units / `77` stories + KS3 `16` units / `96` stories) | **28 / 28 units • 173 / 173 lessons** (`0` mismatches, `0` audit errors) | Hidden inside unit sidebars (`Literary Companion`) | Build-time `library_index.json`: **`~65.9 KB` raw (~14 KB gzip)** |
| **Studio Narration MP3s** | **173 / 173** (`0` missing locally) | Only reachable inside story view | Already hosted on Cloudflare R2 |
| **Anthology PDF Booklets** | **28 / 28** HTMLs + **28 / 28** PDFs synced in R2 manifest | Unit view / masthead only | Already hosted on Cloudflare R2 |
| **Further Reading Books** (`literary_further_reading.js`) | **28 / 28 units • 56 books** (`24` live-verified official author/publisher/museum links; `56` Bookshop.org UK links) | Collapsed drawer at bottom of story | Static JS module (~20 KB) |
| **Key People Dossiers** (`key_individuals`) | **1,059 dossiers** (`~780` unique names) across **70 units** | Locked inside individual units | Needs deduplication before any global hub |
| **Global SEO Index Pages** | **173** individual `/reading/<slug>/` pages exist in `dist/` & `sitemap.xml` | **Blind spot:** no `/library/` or `/reading/` pillar page tying them together | One static pre-rendered hub page |

**Current global sidebar (`index.html`):** 7 top-level items — `Dashboard`, `The Museum`, `The Gallery`, `Step Into`, `Research Labs`, `Practice Challenges`, `For Schools & HoDs`. **`The Museum` (`museum_v2.js`) is currently the *only* chronological spine spanning every era.**

> Note on scope boundaries: KS1 (`ks1_great_fire_of_london`) uses its own KS1 picture-story engine. GCSE / iGCSE units intentionally exclude `guided_reading` arrays. That boundary is pedagogically clean and should stay locked.

---

## 3. UK Pedagogical & Teacher-Discovery Evidence (2023–2025)

### Why teachers actually need *grab-and-go historical stories*
- **Ofsted History Subject Report — *Rich Encounters with the Past* (July 2023):** Highlighted that the strongest primary and secondary history curricula immerse pupils in **stories, human narrative, and rich hinterland** rather than rushing through exam-stripped bullet lists.
- **EEF Disciplinary Literacy Guidance:** Emphasises that reading in history is subject-specific — pupils build historical understanding by encountering authentic voices, period vocabulary, and narrative context, not generic comprehension worksheets.
- **DfE *Working lives of teachers and leaders* & Tes / ImpactEd Evaluations (2023–2025):**
  - Full-time UK teachers continue averaging **~50-hour weeks**, with **61%** viewing workload as unmanageable (Tes 2024).
  - **TES Resources** delivers variety and peer creativity, but quality is inconsistent and teachers burn substantial time filtering, checking accuracy, and reformatting downloads.
  - **Oak National Academy** now reaches roughly half of state-school teachers in England — yet in independent **ImpactEd** evaluations, **over 50% of teachers using Oak reported it had *not* actively cut their workload**, largely because rigid full-lesson sequences still require heavy adaptation for local curricula and SEND pupils.

### The real strategic positioning for HistoryStep
Don’t try to out-TES TES (by becoming a giant cluttered marketplace) or out-Oak Oak (by forcing teachers to rip out their department’s scheme of work). Own the **uncontested middle ground**:

> **Curated, accuracy-checked, commercially cleared, 15-second grab-and-go historical artefacts** — voiced 5-minute read-alouds, printable 1-sheet PDFs & anthology booklets, primary-source museum objects, and concise biography cards — that drop straight into *any* teacher’s existing lesson or homework slot with **zero login**.

A clean global **The Library** view makes that promise legible on the very first click.

---

## 4. Red-Team Critique: 5 Real Ways "The Library" Could Flop

No sycophancy — here are the five realistic failure modes and why each matters:

### Risk 1: Sidebar Bloat & "Museum Gift Shop" Drift
Your global sidebar already has **7** top-level entries. Adding `The Library` (8) and `People Through Time` (9) pushes navigation toward cluttered portal territory where teachers stop reading labels and bounce.
- **Guardrail:** Keep top-level global entries **≤ 7**. Either group `The Gallery` / `Step Into` / `Research Labs` more tightly (e.g., under an `Explore` cluster or moving `The Gallery` into `The Museum`), or keep `The Library` and `The Museum` directly below `Dashboard` as the primary teacher-grab spine while keeping secondary experiences calm.

### Risk 2: "Netflix Scroll Paralysis" at 7:45am
Dumping 173 story cards into one infinite grid looks impressive in a demo and feels exhausting when a Year 7 teacher has 12 minutes before Period 1.
- **Guardrail:** Default to **28 Unit Anthology Shelves** (clean, scannable era bands showing cover plate, KS badge, story count, and 1-click **Anthology PDF** + **Open Shelf**). Provide instant search, **Key Stage (`KS2` / `KS3`)**, **Era**, and **Voice** (*True Story*, *Classic Literature & Verse*, *Eyewitness*) filters, plus an optional **Timeline View** toggle (matching `museum_v2.js`’s calm `Galleries | Timeline` rhythm).

### Risk 3: KS2 Safeguarding Hard-Fail
The Year 9 Literary Companion list includes emotionally heavy passages — including **The Shoah** (`the_shoah`), **Mamie Till-Mobley’s open-casket funeral** (`us_civil_rights`), and **Great War** trauma (`great_war` / `great_war_part2`). Exposing those in a shared global Library to a Year 4/5 pupil would be a serious safeguarding breach.
- **Guardrail:** Mirror `museum_v2.js`’s strict context fence (`isKs2ActiveContext() || isKs2PortalSession()`). In KS2 mode (with Staff Mode OFF), **completely exclude** all KS3 units from the index, filters, counts, search, and timeline.

### Risk 4: Context-Stripping (Unanchored Homework Grabs)
If a teacher copies a link to one isolated story without seeing where it fits conceptually, pupils read it as random trivia instead of building chronological schema.
- **Guardrail:** Every story card must carry a crisp curriculum anchor line: `Part of: [Unit Title] · Enquiry X →` linking straight into the full enquiry lesson, alongside **Read / Listen** and **Copy Homework Link**.

### Risk 5: Building Two Global Hubs Simultaneously
`key_individuals` contains **1,059 dossiers** across 70 units with **`~279` duplicate/overlapping appearances** (e.g. key figures appearing across KS3, Edexcel, AQA, and iGCSE units). Shipping both **The Library** and **People Through Time** in one sprint doubles design, deduping, safeguarding, and maintenance cost before you’ve even verified whether teachers actively use the first global hub.
- **Guardrail:** Ship **Phase 1: The Library** alone. Measure/observe real classroom and teacher-demo usage first. Treat **Phase 2: People Through Time** as a separate decision after Phase 1 proves its worth.

---

## 5. Recommended Lean Blueprint ("The Golden Thread")

### Phase 1 — **The Library** (Stories & Voices Through Time)
- **Zero backend / zero bloat:** Generate a single build-time `public/data/library_index.json` (`~66 KB` raw / `~14 KB` gzipped) containing only the lightweight card fields (`unitId`, `keyStage`, `era`, `lessonIndex`, `bookTitle`, `author`, `mode`, `sourceLabel`, `coverImage`, `cleanSlug`, `pdfPath`, `audioPath`, `estReadMins`, `furtherReadingCount`). Never fetch 28 full unit JSONs on load.
- **Two calm modes** (mirroring `museum_v2.js`):
  - **Shelves (default):** 28 Unit Anthology cards grouped chronologically from Prehistory to the 20th Century, each offering **Open Stories**, **Anthology PDF**, and era/KS/voice tags.
  - **Timeline / All Stories:** Chronological reading spine across all filtered stories with 1-click **Read & Listen** (`/reading/<slug>/`), **Copy Homework Link**, and **Open Lesson** bridge.
- **Instant search & 3 filters only:** Search box + `Key Stage (All / KS2 / KS3)`, `Era`, `Voice (True Story / Literature & Verse / Eyewitness)` — plus a clean **"Also includes printable Anthology PDFs"** header cue.
- **Hard KS2 safeguarding fence:** Strictly hides all 16 KS3 units whenever KS2 context is active.
- **SEO Hub Page:** Pre-render `/library/` in the Vite SEO generator linking out to all 173 `/reading/<slug>/` pages, closing the biggest internal-linking blind spot currently on `historystep.co.uk`.
- **Legal, GDPR & Rights Hygiene:** Zero external trackers, zero AI cover art, zero third-party image pings. Every `coverImage` is already cleared and logged in `scripts/master_rights_database.json`.

### Phase 2 — **People Through Time** *(Deferred Until Phase 1 Validated)*
- Deduplicate the `1,059` `key_individuals` entries (`~780` unique names) into a canonical person graph merging KS2/KS3/GCSE appearances, linking each figure to their portrait/audio, primary sources, and unit lessons.
- Enforce the same KS2 safeguarding fence and sidebar cap (`<= 7` top-level items).

---

## 6. Bottom-Line Recommendation
Build **Phase 1: The Library** using the lean `~66 KB` index, **28 Unit Anthology Shelves** default + **Timeline** toggle, strict KS2 safeguarding fence, `/library/` SEO pillar, and tidy sidebar grouping. **Do NOT build People Through Time yet** — prove teachers love grabbing stories and Anthology PDFs from The Library first.

### Sources & Internal References
- Ofsted (July 2023), *Rich encounters with the past: history subject report*.
- Education Endowment Foundation (EEF), *Improving Literacy in Secondary Schools* (Disciplinary Literacy).
- Department for Education (2023–2025), *Working lives of teachers and leaders* surveys; ImpactEd independent evaluations of Oak National Academy; *Tes* Teacher Wellbeing & Workload reports (2024).
- Internal repo verification: `scripts/audit_literary_companions.cjs`, `src/data/literary_further_reading.js`, `src/engine/museum_v2.js`, `src/data/seo_routes.js`, `data/r2_pdfs_sync_manifest.json`, `index.html`.
