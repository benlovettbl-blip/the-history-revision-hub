---
name: kdp-revision-book-engine
description: Canonical Amazon KDP A4 Paperback GCSE 1-Min Knowledge & Blurt Revision Book pipeline, 2025/2026+ Edexcel paper blueprints, Step-0 Question & Playful-Copy Sign-Off gate, hard-fail audit_kdp_exam_authenticity.cjs compiler hook, whitespace/overflow limits, Mock Review Studio QR parity, and Amazon A+ Content pack workflow. Activate whenever building, updating, or auditing any KDP revision book.
---

# KDP 1-Min Knowledge & Blurt Revision Book Engine (`kdp-revision-book-engine`)

> **Commercial & Print Standard:** Independent **HistoryStep** (`historystep.co.uk`) A4 monochrome `#000000` interior paperbacks with full-colour 300-DPI museum-archive wraparound covers, exported to `G:\My Drive\HistoryStep Exports\kdp\<unitId>\`.

---

## 1. Mandatory Step-0 Sign-Off (Before Building Any Brand-New KDP Book)

**NEVER write full model answers or compile a 96p/104p PDF for a brand-new KDP book until the user approves a 1-screen Sign-Off Table** *(keep this 1 upfront gate for every new Amazon book; bypass it for post-approval fixes, layout/overflow repairs, cover tweaks, A+ updates, or recompiles of an already-approved book — run those end-to-end automatically per `AGENTS.md` §2.1, while still never submitting live to KDP without user confirmation)* containing:
1. **4-Column Stem Sign-Off Table** (Worked Models + Unseen Mock 1 + Unseen Mock 2 if Paper 2), cross-checked against `public/data/mock_review_index/<unitId>.json`, `data/<unitId>.json`, and `data/calibration/past_paper_recency_ledger.json`:
   `| Slot | Proposed Stem | Verbatim Official Spec Bullet | Last Tested Series (2018–25+) |`
   — **zero overlap** between Models and Unseen Mocks, **zero duplicated events** on `Q1(a)/Q1(b)`, **zero direct repeats** of the last 2 live exam series on Unseen slots.
2. **All 6 HistoryStep Playful Branding Touches:** `spineCode`, `archiveStampRef`, `archiveStampNote`, `ownerLostLine`, `retestCuratorNote`, `examinerWarning` (plus shared back-inside `bi-review` honest-review note & `bi-signoff`).
3. **Atlas / Feature Spread Plan** (monochrome Natural Earth `d3-geo` maps, Key Terms, Summits/Matrix, or Countdown pages) & target **exact page count** (`96p` or `104p`, strictly `<= 110p` for UK KDP £2.15 flat printing rate).
4. **2018–2025 Past-Paper Recency & Overdue-Topic Gate:** Maintain `data/calibration/past_paper_recency_ledger.json` annually every June with live Pearson Edexcel `1HI0`, AQA `8145`, Edexcel `4HI1`, CIE `0470`, and OCR `J198` exam topics. **Ban direct repeats of the last 2 live series** on Unseen Practice Paper slots; prioritise genuinely overdue or unexamined spec topics. (Worked Models may still teach technique on classic or recent topics so long as they never duplicate an Unseen Mock prompt.)
5. **Verbatim Spec-Stem Law:** Every mandatory exam question stem (`Q1(a)/(b)`, `Q2`, `Q3/Q4/Q5/Q6`) MUST be drawn verbatim from the official board specification bullets (`public/data/specifications/<spec>.json`) — **never** ask a mandatory question stem on a narrow textbook sub-example not named in the specification (e.g., ask about *"the Puritan challenge to the Religious Settlement"*, not *"the Vestments Controversy"*; *"English direct involvement in the Netherlands"*, not *"the Treaty of Nonsuch"* in the stem; *"Reagan and Gorbachev's changing attitudes"*, not *"Reagan–Gorbachev summit meetings"*). Textbook-named case studies belong strictly inside optional *"You may use..."* stimulus bullets or model answers.

---

## 2. Locked 2025/2026+ Edexcel 1HI0 Paper Blueprints (Hard-Fail Enforced)

| Paper | Duration / Marks | Exact Mandatory Structure | Key Hard-Fail Rules |
|---|---|---|---|
| **Paper 1 (10–13)** | `1 hr 20 mins` · `52m` (+4 SPaG Q5/6) | `Q1(a) [2]` + `Q1(b) [2]` · `Q2(a) [8]` + `Q2(b) [4]` · `Q3 [4]` · `Q4 [12]` · **`EITHER Q5 OR Q6 [16+4]`** | `Q1(a)` & `Q1(b)` must test **two distinct features/topics**. Zero legacy `"Describe two features"`. |
| **Paper 2P (P1–P5)** | `55 mins` (of `1 hr 50 mins`) · `32m` (0 SPaG) | `Q1(a) [4]` + `Q1(b) [4]` · `Q2 Narrative [8]` · **`Q3: Pick 2 of 3 [8+8]`** | `Q1(a)` & `Q1(b)` must test **two completely separate events** (different years, `<0.35` token overlap). Each Q3 option isolates **one** event before `"for"`. Clean single-focus Q2 narrative stems. **Zero SPaG.** |
| **Paper 2B (B1–B4)** | `55 mins` (of `1 hr 50 mins`) · `32m` (0 SPaG) | `Q1(a) [2]` + `Q1(b) [2]` · `Q2 Explain why [12]` · **`EITHER Q3 OR Q4 [16]`** | `Q1(a)` & `Q1(b)` must test **two distinct features/topics**. Explicit `OR` divider between Q3 and Q4. **Zero SPaG.** |
| **Paper 3 (30–33)** | `1 hr 30 mins` · `52m` (+4 SPaG Q3d) | `Q1 Inference [4]` · **`EITHER Q2(a) OR Q2(b) Explain why [12]`** · `Q3(a) [8]` · `Q3(b) [4]` · `Q3(c) [4]` · `Q3(d) [16+4]` | **Mandatory choice of two distinct 12m `"Explain why"` prompts (`Q2(a) OR Q2(b)`)** — NEVER `"No Optional Questions"` or single compulsory Q2. |

---

## 2B. Multi-Board Blueprints & Anti-Bleed Rules (Beyond Edexcel `1HI0`)

Never adapt an Edexcel template loosely to another board. Before authoring Book 1 of any new exam board, confirm: (a) official specification JSON exists in `public/data/specifications/`, (b) 3 years of real mark schemes are seeded into `data/calibration/examiner_memory_bank.json`, and (c) the board's `PAPER_RULES` entry is active in `scripts/audit_kdp_exam_authenticity.cjs`.

| Board | Critical Date-Window & Tariff Rules | Anti-Bleed / Structural Laws |
|---|---|---|
| **AQA GCSE (`8145`)** | Paper 1A/1B/2A/2B (`4m/4m/8m` interpretations; `4m/8m/12m/16m+4`). Exact AQA windows (*Elizabethan c1568–1603* allows 1599 Globe & 1601 Poor Law; *Germany 1890–1945* runs past 1939; *Health c1000–present*). | **Rotating Historic Environment Law:** AQA's 16m site rotates *every year*. NEVER hard-bake one expiring annual site into an undated evergreen paperback — use a generic Site-Method Lab + free QR annual site supplement, OR date-badge the cover/subtitle by exam year. Zero `1HI0` / `3-Aspect Rule` / `PEEL Bookend` bleed. **2027 Commercial Image Lock:** Exclude website L13 Source B (`he_2027_battle_abbey_senlac_ridge.jpg`, `CC BY-SA 4.0`) from any paid Battle of Hastings book — use `he_2027_battle_abbey_pd.jpg` (1865 engraving) + PD Bayeux/Arbo plates and Hub SVGs; for Spanish Armada use `l12_siege_of_antwerp_1585.jpg` (PD Jan Luyken), never mislabelled `l08_banner_vroom_galleons.jpg`. |
| **Edexcel iGCSE (`4HI1`)** | Distinct windows (e.g., Cold War `1943–72`, NOT `1941–91`; Medicine `1848–1948`; Germany `1918–45`). Board-exact tariffs (`6m/8m/16m`). | Zero UK-only `1HI0` SPaG claims or wrong-century content. |
| **Cambridge iGCSE (`0470/0977`)** | Board-exact Paper 1 (`4m/6m/10m`) & Paper 2 source protocols; 20th-C Core + Depth windows. | Zero UK `1HI0` jargon or Edexcel PEEL formulas. |
| **OCR B (`J411`), OCR Ancient (`J198`) & Eduqas** | Exact AO splits, BC/AD date handling (`bcDates: true` for `J198`), and board-authentic command stems. | Seed official spec + 3 yrs mark schemes first; zero leaked Edexcel labels. |

## 2C. Amazon Visual Board-Separation Standard

Give every exam board an unmistakable cover badge, spine prefix, and accent trim so parents and pupils never accidentally buy the wrong board's edition of the same topic on Amazon:
- **Edexcel GCSE (`1HI0`):** `EDX · P1 · 11` / `P2 · B4` / `P2 · P5` / `P3 · 31`
- **AQA GCSE (`8145`):** `AQA · 8145 · 2BC` (distinct accent colour band)
- **Edexcel iGCSE (`4HI1`):** `iGCSE · 4HI1 · 01-6`
- **Cambridge iGCSE (`0470`):** `CIE · 0470 · D-B`
- **OCR Ancient (`J198`):** `OCR · J198 · 01-A`

## 2D. Exam-Board Trademark & Nominative Compatibility Standard (UK TMA 1994 s.11(2)(c))

- Always prefix exam-board names on covers, subtitles, interior title eyebrows, back mastheads, and A+ Content headers with **`For`** (`FOR EDEXCEL · PAPER 1`, `FOR AQA GCSE...`, `For Edexcel GCSE Paper 1 (1HI0/11): ...`) and display **`INDEPENDENT GCSE (9–1) REVISION GUIDE`** / non-endorsement disclaimers clearly.
- Keep combined **Title + `": "` + Subtitle strictly `<= 148` characters** (well inside KDP's 200-char limit and below Amazon UK's ~150-char desktop search truncation point so zero words clip mid-word), ALWAYS include **`GCSE`** (or `iGCSE`) explicitly in Title/Subtitle, keep `alt`-text keywords strictly `<= 100` characters, and **NEVER mix Adult categories (`Education & Reference > ...`) with `Teen & Young Adult` categories** on the same listing (triggers Amazon's *"conflicting Adult and Young Adult categories"* quality recommendation — keep all 3 GCSE Kindle categories inside `Teen & Young Adult`, or all 3 strictly within Adult `Education & Reference`).
- Never use exam-board logos, corporate wordmarks, official endorsement badges, look-alike trade dress, or copied official exam papers/mark schemes.

---

## 3. Hard-Fail Automated Gates (Built into `generate_kdp_rapid_revision_book.mjs`)

1. **Exam Authenticity, Spec-Stem & Recency Gate (`scripts/audit_kdp_exam_authenticity.cjs`):**
   - Runs automatically inside `compileBook()` **before Puppeteer PDF export** (and standalone via `--all` / `--unit=<unitId>`).
   - Hard-fails on: duplicate/overlapping `Q1(a)` & `Q1(b)` topics or shared years; missing Paper 3 `Q2(a) OR Q2(b)` choice; outdated durations (`1h 45m`, `52m`, `1h 20m` for P3); SPaG claims on Paper 2; clunky double-noun Q2 or bundled two-event Q3 stems; out-of-window years (`cme_new <= 1995`, `weimar <= 1939`, `eee <= 1588`, `cold_war <= 1991`, plus AQA/iGCSE/CIE windows); parentheses `(...)` or banned AI-sheen words inside `>= 8m` `.md-answer` essays; repeated stems between Models and Unseen Mocks; **any mismatch** against `data/kdp_book_mock_presets.json` or `public/data/mock_review_index/<unitId>.json`; **non-spec textbook-only mandatory stems** (vs `public/data/specifications/<spec>.json`); **direct repeats of recent live series** in `data/calibration/past_paper_recency_ledger.json` (`publishedLock: true` Books 1–2 warn only); **board-code typos** in `data/rapid_recap/<unitId>.json`; and Edexcel jargon / unguarded rotating-site bleed on non-Edexcel books.
2. **Interior & Cover Print Gates:**
   - `0px` page & card overflow, `8.5 mm` blurt pitch (`8.4–8.6 mm`), footer clearance `>= 1.5 mm`, **`0` vertical whitespace gaps `> 14 mm` on `pp. 2–N` (built into `compileBook()`)**, exact `120/120` unique quiz Q&As, `0` stale page references, `0` banned strings (school identifiers, `The History Department`, `Pass 1`, `Pass 2`, `Chip:`).
   - Cover: pure empty white barcode box, back disclaimer `>= 6.35 mm` above trim, spine text margin `>= 1.59 mm` each side (`>= 79p`). Front-cover captions use clean `9pt` (Paperback) / `30px` (Kindle) plain-English historical labels only — never `(Public Domain)` or archive codes (keep full provenance on Page 2 Copyright & back-cover colophon).
3. **Visual Inspection Gate:**
   - Render & inspect PNG previews of every modified/new page (`p.1`, spreads, atlas, exam technique, mock prompts, writing booklet, models, self-mark, cover) via `read_file` before upload.
4. **Optional Paid External Gemini Vision Proofread (Reminder-Only Gate):**
   - After a new or majorly revised KDP paperback/workbook passes all automated & Eyes-First checks, proactively remind the user to optionally run an external Gemini Vision Proofread (`batch` 50%-off mode; see `scripts/audit_kdp_mock_vision.mjs` for mock books or `node scripts/audit_kdp_book_vision.mjs --book=<cme|cold_war|medicine|all>` for Pass A Wrap Cover, Pass B page-by-page layout/caption/fact check, and Pass C Part 3 Quiz ↔ Answer Key 1-to-1 parity, mirroring `PROOFREAD_REPORT.md` to the export folder) before ordering Amazon proofs — **NEVER execute paid Vision API calls silently without explicit user approval.**

---

## 4. Standing Tone & Editorial Guardrails (Books 6–17)

- **Page-Budget & Proportional Writing-Booklet Law (`88–104p`, `>= 79p` spine, `<= 110p` £2.15 flat tier):** Never pad books with excess blank lines to chase a round page count. Allocate **`8` ruled writing pages** for full `52m` Paper 1/3 mocks and **`6` ruled writing pages per mock (`12p` total for 2 mocks)** for `32m` Paper 2P/2B half-paper mocks (`1p` Q1a+b, `2p` Q2, `1p` Q3 #1, `1p` Q3 #2, `1p` Extra Continuation — maintaining even L/R parity).
- **Night-Before 18 Killer Facts Sheet:** On Paper 2 books with a 2-page Exam-Week Countdown spread, pair Day 7→1 Countdown (left) with a **Night-Before Sheet: 18 Killer Facts, Stats & Phrases** + Combined Paper 2 Exam-Room Clock (right) instead of duplicating the p. 3 RAG mastery tracker.
- **Zero `"Official"` Exam-Board Branding:** Ban `"Official Edexcel"` / `"Official Spec Audit"` across all book headers, interiors, and listing sheets; always use nominative `"for Edexcel"` / `"Aligned to Pearson Edexcel"`.
- **Nominative Board Phrasing (Titles & Subtitles):** Always write **`"for Edexcel GCSE..."` / `"for AQA GCSE..."`** (never bare `"Edexcel..."` or `"AQA..."` leading a title/subtitle) in **both** Paperback and Kindle eBook metadata fields for clean trademark separation.
- **Linked Paperback ↔ Kindle Title Hygiene & KDP Bookshelf Check:** When a Kindle eBook and Paperback are linked on Amazon KDP, Bookshelf displays the eBook title at the top of the linked card. Always check **both** `Edit Paperback Details` and `Edit eBook Details` before publishing so the Paperback main title reads cleanly (never accidentally inheriting `"Digital Guide"` or dropping `"For"` before the exam board), keep `"For <Board>..."` in both subtitles, and keep the 120-Q quiz pip-free (`0` `▸`/`tiered` copy, `100%` spec-entity coverage, `120/120` bolded Answer Key keywords — enforced automatically by `auditKdpQuizBank()` in `scripts/audit_kdp_exam_authenticity.cjs`).
- **Kindle eBook Defaults (Zero KDP Select Conflict):** Keep GCSE & Museum eBooks whose prose overlaps `historystep.co.uk` **Wide / Non-Select** (full 70% royalty on `£1.77–£12.99`, zero 90-day digital exclusivity conflict; reserve KDP Select strictly for book-only titles). If an eBook is accidentally enrolled, cancel within Amazon's **3-day grace window** (`Bookshelf ... → Manage KDP Select → untick enrolment`). Keep **AI-Generated Content** answers consistent across linked Paperback and Kindle editions (`Images: None`).
- Keep dry, syllabus-accurate British wit on playful cover stamps, owner lines, and side-effects strips (e.g., teasing Edexcel vs AQA boundaries, spelling, or pre-modern tropes).
- Never joke about dictatorship, legalised terror, atrocities, racial violence, persecution, famine, displacement, or live/recent conflicts — apply calm, sober, impartial phrasing matching Book 3 (`cme_new`) for sensitive units: specifically **Russia & the Soviet Union (1917–41)**, **Mao's China (1945–76)**, **The USA (1954–75)**, **Migrants in Britain**, and **The American West**.
- Avoid invented statistical claims in body or footer copy if phrasing can stay naturally warm without them.

---

## 5. End-to-End Build & Sync Checklist

1. Author `scripts/lib/kdp_book_<slug>.mjs` (after Step-0 sign-off).
2. Add unseen mock preset(s) to `data/kdp_book_mock_presets.json` (**matching book stems word-for-word**; Paper 3 uses two `p3_q2` entries!).
3. Rebuild Mock Review Studio indices: `node scripts/build_mock_review_question_index.cjs`.
4. Compile KDP PDFs + previews (automatically runs `audit_kdp_exam_authenticity.cjs`):
   `node scripts/generate_kdp_rapid_revision_book.mjs --unit=<unitId> --preview="temp_backups/kdp_previews_<slug>"`
5. Generate Amazon A+ Content pack (`4 × 970×600` PNGs + upload guide):
   `node scripts/generate_kdp_aplus_pack.mjs --unit=<unitId>`
6. Verify across all finished books: `node scripts/audit_kdp_exam_authenticity.cjs --all`.
7. Run `npm run audit:security` + `node scripts/verify_sanitization.cjs`, commit explicitly touched files, and batch-push to `origin main`.

---

## 6. Locked 80-Page Full-Colour Visual Revision Guide & Active Recall Book Engine (`v7`)

- **Engine & Config Split:** `scripts/generate_kdp_colour_revision_blurt_book.mjs` (~85% reusable) + `scripts/lib/colour_rev_config_<slug>.mjs` (~15% per-unit config). Locked pilot edition: **`cme_new`** (`HS-CRB-CME-COLOUR-80P-V7`, exported to `G:\My Drive\HistoryStep Exports\kdp\cme_colour_80p_v7\`, scripts frozen in `temp_backups/kdp_colour_v7_final_locked/`). Supports optional `--author="Name"` (`Page 1`) and `--author-on-front` (`Front Cover`); defaults to clean **brand-only (`HISTORYSTEP`)** front cover while keeping human author metadata in KDP Tab 1.
- **Commercial Retail Cover (`v7` Option 1 — Midnight Authority):** Full-bleed midnight navy upper half (`#162B4D → #0D1B30`), top `#0F766E` teal exam-board bar (`For Edexcel GCSE (9–1) History` + gold `2026+ EXAMS`), rising 3-step `HISTORYSTEP` geometric SVG mark, tilted `-6°` warm-gold **`AUDIO INCLUDED / ON EVERY TOPIC / SCAN QR TO LISTEN / NO APP NEEDED`** seal, 3-step `1. Revise · 2. Recall (15 Write-In Recall Spreads) · 3. Test` strip, uncropped Camp David plate, bottom teal bar (`Revise · Recall · Remember Every Fact` / `80 Full-Colour Pages · Write-In Recall & Timeline · Paper 2 (1HI0/P5)`), zero `KT` / zero `Blurt` / zero `Balanced & Impartial` on front cover. Zero-jargon back cover with 3 plain chronological bands.
- **Print & Cost Specs:** **`8.5 × 11 in`** (`215.9 × 279.4 mm`) Standard Color interior with white paper, **exact `80p`** (**£3.01 UK print cost**), No Bleed interior + **`0.125 in` bleed Matte wrap cover** (`17.4302 × 11.25 in`) with unlettered navy spine (`4.576 mm`) and pure empty white `56 × 34 mm` barcode reserve.
- **Locked 80-Page Architecture:**
  - `p. 1`: No-bleed Title Page (`HISTORYSTEP` + 3 plain date bands + Ownership Nameplate) · `p. 2`: How to Use, 2×2 Habits, 3 Rules & Imprint · `p. 3`: Single-Table Contents & Scoreboard · `p. 4`: Master Timeline · `p. 5`: 3-KT Roadmap & balanced 9-Subtopic Coverage Grid (`p5SubGap = 0px`).
  - `pp. 6–28`: **Part 1** — Context page (`p. 6`, non-examined) + 15 examined visual pages + **7 interleaved full-page original GIS maps** (`d3-geo` Natural Earth SVGs, zero external raster maps).
  - `p. 29`: 14 Treaties & UN Resolutions · `pp. 30–31`: 16-leader colour Who's Who gallery.
  - `pp. 32–61`: **Part 2** — 15 facing Active Recall spreads (L: 1-Min Recall Key ↔ R: `8.5 mm` 1-Min Recall Sheet w/ British Studio Audio QR).
  - `pp. 62–69`: **Part 3** — 80 unique quick-fire quiz Qs (`11.2px` stems) · `pp. 70–71`: Compact 2-page Answer Key (`40/page`, `9.4px`).
  - `pp. 72–73`: Paper 2P Quick-Map & Sentence Starters + 9 fresh exercise-book exam stems (zero overlap with mocks).
  - `pp. 74–77`: **4-page Fillable Visual Knowledge Organiser Timeline** (12 chronological arrow-linked rows w/ ruled boxes, causal link line, tick-off Word Banks) + **55-Minute Paper 2P Exam Clock** on `p. 77`.
  - `p. 78`: 2-col Provenance Register (zero raw URLs) · `p. 79`: Free Digital Hub & For Parents & Carers (zero B&W mock or school bulk-order upsells) · `p. 80`: Command Words & Edition Details.
- **Hard Design & Content Locks:** Oxford/Hodder unboxed editorial style (`Lora` headings, hairline rules, zero stretched boxes); print naming strictly **`Active Recall` / `1-Min Recall`** (`0` `"Blurt"` outside `p. 2` parenthetical & Amazon backend keywords); plural era-accurate `Competing Perspectives` labels (Education Act 1996 ss.406–407); **zero mark schemes or full mock writing booklets inside colour books** (offloaded free to `historystep.co.uk` Mock Review Studio via QR; B&W Exam Practice & Mock Workbook paperback line shelved 1 Jan 2027); zero AI images; zero external raster maps; enforced by 8 hard automated compiler gates + `32/32` Edexcel spec keyword coverage (`cme_new`).
- **Audio-First Visual Plate Selection & Who's Who QR Standard (`$0.00` Future TTS):** When authoring any new `colour_rev_config_<slug>.mjs`, select every Topic Page visual source and Atlas companion photo FIRST from the unit's already-voiced `public/data/source_tours/<unitId>.json` (`banner_intro` / `source_tour` — every UK GCSE unit has `24–66` ready-voiced plates!) plus `masterpiece_gallery.json` and `museum_v2_tours_specs.json` so `findSourceTour()` achieves 100% visual-source audio QR parity at zero new TTS spend. On 8-card Who's Who pages, place **1 header QR per page** (`?unit=<unitId>&whoswho=1|2`, `44×44px` in `.ww-head`) rather than 8 tiny card QRs (preserving portrait/bullet legibility, KDP uncoated-paper scan reliability, and 1-scan `Play All 8` / `Test Me` phone UX).
- **Theme C `v5` Front-to-Back Full-Colour Standard — Option 1-Swap Front Matter (Flagship Engine — 4 Locked Editions, Zero Bulk-Order Copy):** Reusable inside `scripts/generate_kdp_colour_revision_blurt_book.mjs` via `designTheme: 'C'` + `interiorBleed: true` (`8.625 × 11.25 in` interior PDF / `8.5 × 11 in` trim). Covers every page from cover to cover with zero Design A leftovers, zero duplicate contents pages, **zero truncated words**, **zero bulk/school-order copy on interior or back wrap cover**, and a permanent hard-fail **`internalGap <= 38px`** check inside Gate 4 (no `margin-top: auto` deserts):
  - **`p. 1` Title Page:** Museum-mat plate + **richer multi-bullet Era Cards** (`CFG.p1EraCards`, 4 bullets on 3-KT books, 3 bullets on 5-Era Medicine) + solid nameplate lines.
  - **`p. 2` How to Use (`v2` Illustrated Journey, 1 Jan 2027):** Theme C gradient masthead + 3 side-by-side `READ → RECALL → TEST` cards (gradient header w/ big numeral & `Part N · Pages X–Y` pulled from `CFG.p2Steps` titles, HistoryStep line-art SVG panel, `CFG.p2StepBullets` 4-item ✓ checklists `>= 12px`, italic tip) on a CSS `subgrid`, 4-column icon Habits strip (`Say It Out Loud` kept), navy Golden Rules band (`CFG.p2Rules`), slim 2-col imprint (`>= 8.5px`). Zero paragraph walls, zero sibling/class reuse copy, zero internal gap above imprint.
- **Standing Rule — Cross-Book Visual Upgrades (Applies-to: all Full-Colour Guides; Excludes: unit-specific factual/content fixes):** When the user makes a general visual/layout comment about any page of one colour revision guide, treat it as a request for **every** locked edition: fix it in the shared engine (`generate_kdp_colour_revision_blurt_book.mjs`), add any per-unit copy to each `colour_rev_config_<slug>.mjs`, recompile all books to their `defaultOutDir`, and Eyes-First inspect the changed page in each.
  - **`p. 3` SINGLE Master Contents & Shaded `R·A·G` Specification Checklist (`CFG.specChecklist`):** Solid coloured KT/Era headers, tinted left sub-topic gutter cells, alternating shaded sub-topic bands (`1.1` white / `1.2` soft era wash / `1.3` white), auto-computed `p. X` + white `R` Recall pills (hard-error on unknown `topicId`), colour `R·A·G` circles, top `Start Here` strip (`p. 4` Timeline, `p. 5` Big Picture & Scoreboard, `p. 6` Context/Reference), and bottom dark-navy `FULL BOOK MAP` bar.
  - **`p. 4` Master Timeline:** Full-course timeline (untruncated wording).
  - **`p. 5` Big-Picture Turning Points, Continuity & My 80-Question Quiz Scoreboard:** Unified Theme C gradient masthead, shaded 3-KT (w/ `BIG-PICTURE TAKEAWAY` strip) or 5-Era cards (`Turning Points` / `Continuity`), single-line Paper-at-a-Glance bar, and 4-cell full-word `MY 80-QUESTION QUIZ SCOREBOARD` (`margin-top: 0`).
  - **Part 1, Reference, Part 2 & Back (`pp. 6–80/92/118`):** Seam-free Topic Mastheads + `OPEN LESSON` QRs, 4-Step Story Chains, 6-term `KEY TERMS`, `VS` + Navy Verdict, Warm Dot-Grid 3-card Studios, `<= 60px` bottom-gap `custom-focus` pages, `expandRecapDisplay()` print-only Part 2 Recall expansion (`$0.00` TTS impact), Theme C Exam Quick-Map & framed Practice Stems (zero B&W upsells), Digital Hub (`p. 79`/`117` — featuring **For Parents & Carers: How to Help in 5 Minutes**, zero school/bulk-order copy on interior or back wrap cover), Inside Back Cover (zero duplicate QR), and continuous mirrored `18px` fore-edge strips.
  - **Zero-Word-Truncation Rule:** Spell out truncated English words (`Cairo Conference`, `West Bank`, `East Jerusalem`, `Black September`, `government`, `statistics`/`figures`, `including`, `population`, `international`, `Historic Environment`, `evacuation`, `18th–19th Century`, `775-Year`, `Medieval & Renaissance`, `Western Front & Mixed`, `Section A`/`Section B`, `Resolution 181/194/242/338`, `years`/`weeks`); retain only true official acronyms (`UN`, `PLO`, `IDF`, `USSR`, `USA`, `UK`, `NHS`, `RAMC`, `NATO`, `SALT`, `INF`, `SDI`, `FRG`, `GDR`, `PFLP`, `OAPEC`, `UNRWA`, `UNEF`, `UNSCOP`, `SPaG`, `QR`, `p.`/`pp.`, `KT 1`–`3`).
  - **Locked Editions (All 32/32 Gates PASS, Proofread-Cleared, Zero Bulk-Order Copy, `0` Editorial Gaps, `0` Truncations):** **`cme_new`** (`80p v13`, `HS-CRB-CME-COLOUR-80P-V13`, `G:\My Drive\HistoryStep Exports\kdp\cme_colour_80p_v13\`, `£3.01` UK print → `£9.99`/`£2.98` net, `27` spec pts, `44/44` terms, Option C 12-Stop Winding Story Route on `p. 5`, Ben-Gurion `PM 48–54, 55–63` & Eshkol crop, prior `v7`–`v12` preserved), **`gcse_cold_war`** (`80p v6`, `HS-CRB-CW-COLOUR-80P-V6`, `G:\My Drive\HistoryStep Exports\kdp\cold_war_colour_80p_v6\`, `£3.01` UK print → `£9.99`/`£2.98` net, `26` spec pts, Option C 12-Stop Winding Story Route on `p. 5`, Berlin Wall Map 4 labels fixed `hits=0`, `p. 65` giveaways removed, `p. 72` Q1a+b `~12 mins`/Q2 `~15 mins`, `pp. 74–75` dates `1941–1955`/`1956–1968`, prior `v1`–`v5` preserved; unlettered `4.576 mm` spine on 80p), **`edexcel_medicine`** (`118p v9`, `HS-CRB-MED-COLOUR-118P-V9`, `G:\My Drive\HistoryStep Exports\kdp\medicine_colour_118p_v9\`, `£4.04` UK print → `£10.99`/`£2.55` net, `29` spec rows, Option D 5-Era Radial Visual Mind Map on `p. 5`, symmetric Scutari `coverCropBox`, italic lowercase `c` in `c1250–PRESENT`, `52 marks total (48 + 4 SPaG)`, KT5 `Western Front` headers, Cushing `54%→29%`, fresh Q4 surgical improvements stem, prior `v5`–`v8` preserved; `6.75 mm` lettered spine), and **`weimar_nazi_germany`** (`92p v3`, `HS-CRB-WNG-COLOUR-92P-V3`, `G:\My Drive\HistoryStep Exports\kdp\weimar_colour_v3\`, `£3.33` UK print → `£10.99`/`£3.26` net, Paper 3 Exam Masterclass + 7 colour-annotated Grade 8–9 models + 3 rotated full-page GIS maps `pp. 7, 9, 20`, Elections Data `p. 29`, zero exam repetition, zero truncations, prior `v1`–`v2` preserved; unlettered `5.262 mm` spine).
