# Key Stage 1 History Benchmark: Oak National Academy (2026) vs HistoryStep Pilot Unit 1

**Date:** 19 December 2026  
**Benchmark Target:** Oak National Academy Primary KS1 History (`https://www.thenational.academy/teachers/programmes/history-primary-ks1/units`)  
**HistoryStep Pilot:** `ks1_great_fire_of_london` — *The Great Fire of London (1666)* (Year 2, Ages 6–7)

> **Methodology:** Grounded directly in live 2026 Oak National Academy KS1 History pages retrieved on 19 December 2026, specifically:
> - Programme index: `history-primary-ks1/units`
> - Year 1 Unit 1: *Changes within living memory: what changed during Elizabeth II's lifetime?* (6 lessons)
> - Year 2 Unit 2: *Queen Victoria: how did Britain change during her lifetime?* (12 lessons)
> - Year 2 Lesson: *Significant individuals: how did they change the world?* → *Al-Razi, the doctor who cared for everyone*

---

## 1. Executive Takeaway

Oak National Academy's 2026 KS1 History programme is the gold-standard **free UK benchmark** for non-specialist Year 1–2 teachers. Encouragingly, HistoryStep's pilot architecture **already matches Oak's core unit length (6 lessons)** and **outperforms Oak strongly on museum-grade visual authenticity, physical infant classroom deliverables, read-aloud British audio, and early-reader accessibility**.

Crucially, Oak's 2026 KS1 History programme does **not** include a standalone *Great Fire of London* History unit (Oak treats the Great Fire only as a Year 2 *English* non-chronological report sequence). That creates an immediate commercial adoption wedge for HistoryStep's museum-archive *Great Fire of London* pack.

At the same time, benchmarking live Oak lessons exposed **4 concrete teacher-usability gaps** in our Pilot Unit 1 — all 4 are fixed immediately alongside this benchmark.

---

## 2. Side-by-Side Structural Benchmark

| Dimension | Oak National Academy KS1 History (Live 2026) | HistoryStep Pilot Unit 1 (`ks1_great_fire_of_london`) | Gap / Verdict |
| :--- | :--- | :--- | :--- |
| **Standalone Great Fire History Unit** | None in KS1 History programme (Great Fire lives in Y2 English only). | Full 6-lesson UK NC History enquiry (*Events beyond living memory*). | **HistoryStep commercial wedge** |
| **Standard Unit Pacing** | 6 lessons for standard units (*Elizabeth II*: 6; *Queen Victoria*: 12 depth). | 6 × 40-minute lessons (`4m` recall · `9m` carpet · `3m` move · `19m` practical/glue-in · `5m` plenary). | **Aligned** |
| **Lesson Learning Outcome** | Explicit pupil-facing `"I can ..."` statement on every lesson page & unit list. | Previously only an enquiry question on web; no explicit `"I can..."` line. | **Adopt now (Oak win #1)** |
| **Key Learning Points** | 3–5 concise bullet takeaways per lesson so non-specialists know what must stick. | Previously unit-level `core_3_facts` only; no per-lesson takeaway bullets. | **Adopt now (Oak win #1)** |
| **Common Misconception Card** | Dedicated *Common Misconception* warning per lesson (e.g. *Al-Razi*: sickness ≠ bad spirits). | Previously 6 myths on back of Teacher Quick-Card only; hidden inside lessons. | **Adopt now (Oak win #1)** |
| **Keywords per Lesson** | ~3 explicit child-friendly keywords with simple dash definitions. | 7 Star Words with syllable beats, phonetic guides, and museum photos — previously text-only (no audio). | **Audio upgraded now** |
| **Editable PowerPoint Deck** | Free `.pptx` download per lesson with teacher slide guidance. | 49-slide editable `Century Gothic` `.pptx`, **missing Speaker Notes** and **404ing on live R2**. | **Fix both now (Oak wins #2 & #3)** |
| **Quizzes** | 6-question *Prior Knowledge Starter* + 6-question *Assessment Exit Quiz* (with PDF). | 3 oral *Look & Remember* warm-ups + 6-question *Quick Picture Check* per lesson — previously silent. | **Audio upgraded now (Oak win #4)** |
| **Classroom Teacher Tip & Supervision** | Per-lesson *Teacher Tip* + content guidance / adult supervision tag where sensitive. | Unit-level Gentle Reassurance script; per-lesson Teacher Tip now added inside Teacher Brief & PPTX notes. | **Adopt now** |
| **Visual Archive Integrity** | Mixed illustrations, paintings, and stock assets (OGL v3.0). | **100% Eyes-First verified, commercial-cleared open-access museum archives (Zero AI Art)**. | **HistoryStep leads** |
| **Infant Print & Practical Pack** | Slide PPTX + single worksheet PDF + quiz PDFs. | 6 deliverables in **full warm colour**: 49p Carpet PDF + `.pptx`, 4p Laminated Table Cards, 8p Floorbook & Glue-In Pack, 6p KO & Working Wall, 2p Teacher Quick-Card, 16p Class Storybook. | **HistoryStep leads** |
| **Web Audio & Early-Reader UX** | Video transcript (teacher-led video); no tap-to-hear card/quiz audio. | Fullscreen *Carpet Story Mode* + **103 warm British Edge Neural MP3s** across every slide, Star Word, Key Person, Quiz Q, and interactive Web Storybook. | **HistoryStep leads** |
| **Pupil Logins / GDPR Friction** | Share-lesson link (no pupil accounts required). | Zero pupil logins, strict KS1 safeguarding fence (`?portal=ks1&locked=true`). | **Parity** |

---

## 3. Notable Oak Design Insights to Retain for KS1 Units 2–6

1. **Prior Knowledge & "Why This, Why Now" Sequencing:** Every Oak unit explicitly states what EYFS/prior unit knowledge pupils draw on and what future KS2/KS3 units it feeds (e.g., *Elizabeth II* → *Photographs from history* → *Queen Victoria* → KS2 *Benin*). When we build KS1 Units 2–6, we should expose a compact 2-line *"Before & After"* link card on the Teacher Quick-Card and lesson overview.
2. **Oral-First Starter vs Exit Checks:** Oak splits retrieval into 6 starter questions and 6 exit questions. For Year 1–2 ages 5–7, keeping our **3 quick oral *Look & Remember* starters** (carpet-friendly, `< 3 mins`) plus **6 audio-enabled *Quick Picture Check* exit questions** avoids worksheet fatigue while preserving retrieval rigor.
3. **Calm Single-Purpose Lesson Shell:** Oak's lesson page gives a busy non-specialist teacher immediate clarity — *Slides*, *Learning Outcome*, *Key Learning Points*, *Keywords*, *Misconception*, *Worksheet*, *Quizzes*. Our new dedicated `src/engine/ks1_lesson_renderer.js` replaces the old secondary-school fallback shell with that exact calm infant clarity — plus giant **Carpet Story Mode** and **1-click full-colour print shelf**.

---

## 4. The 4 Oak-Benchmarked Fixes Shipped Immediately in Pilot Unit 1

1. **Per-Lesson Oak Pedagogical Metadata:** Added `learning_outcome` (`"I can ..."`), `key_learning_points` (3 crisp bullets), `common_misconception` (`myth` + `fix`), and `teacher_tip` to all 6 lessons in `data/ks1_great_fire_of_london.json` and surfaced them in the new dedicated **KS1 Lesson Launchpad** (`src/engine/ks1_lesson_renderer.js`).
2. **49-Slide PowerPoint Speaker Notes:** Added teacher presenter notes (`s.addNotes(...)`) on every slide of `ks1_great_fire_of_london_carpet_slides.pptx` covering learning outcome, read-aloud pacing, Star Words, Turn & Tell cues, misconception watch-outs, clue/plenary answers, and TA scribing notes.
3. **Production `.pptx` R2 Download Fix:** Updated `scripts/sync_pdfs_to_r2.mjs` to upload `.pptx` files alongside `.pdf` files with the Office MIME type and `attachment` disposition so the editable deck downloads cleanly on live `historystep.co.uk` instead of returning 404.
4. **100% Audio Coverage (42 → 103 British Edge Neural MP3s):** Synthesized and wired MP3 audio for Carpet Slides 7 & 8 (`task` + `plenary`), all 7 Star Words, all 6 Key Individuals, all 36 Quiz questions, and the interactive Web Storybook (`textbook.html`), with **zero `window.speechSynthesis`**.

---

## 5. Verification Boundary & Honest Limitations

- This benchmark compares **published structure, teacher scaffolding, and downloadable deliverables** against Oak National Academy's live 2026 pages. It is **not** a substitute for observing real Year 2 pupils using the printed glue-ins and Carpet Story Mode in a live classroom.
- Next real-world validation step: hand the 2-page Teacher Quick-Card, 49-slide `.pptx`, and 8-page Floorbook & Glue-In Pack to one willing Year 2 teacher (even outside your school) for a single 40-minute Lesson 2 trial run before scaling KS1 Units 2–6.

*Branding & Rights Note: Independent commercial educational benchmark prepared for HistoryStep (`historystep.co.uk` / `contact@historystep.co.uk`). Oak National Academy curriculum structures referenced under public web review (OGL v3.0 attribution noted where quoted).*
