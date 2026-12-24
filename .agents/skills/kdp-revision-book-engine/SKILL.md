---
name: kdp-revision-book-engine
description: Canonical Amazon KDP A4 Paperback GCSE 1-Min Knowledge & Blurt Revision Book pipeline, 2025/2026+ Edexcel paper blueprints, Step-0 Question & Playful-Copy Sign-Off gate, hard-fail audit_kdp_exam_authenticity.cjs compiler hook, whitespace/overflow limits, Mock Review Studio QR parity, and Amazon A+ Content pack workflow. Activate whenever building, updating, or auditing any KDP revision book.
---

# KDP 1-Min Knowledge & Blurt Revision Book Engine (`kdp-revision-book-engine`)

> **Commercial & Print Standard:** Independent **HistoryStep** (`historystep.co.uk`) A4 monochrome `#000000` interior paperbacks with full-colour 300-DPI museum-archive wraparound covers, exported to `G:\My Drive\HistoryStep Exports\kdp\<unitId>\`.

---

## 1. Mandatory Step-0 Sign-Off (Before Building Books 6–17)

**NEVER write full model answers or compile a 96p/104p PDF for a new unit until the user approves a 1-screen Sign-Off Table** containing:
1. **Every Exam Question Stem** (Worked Models + Unseen Mock 1 + Unseen Mock 2 if Paper 2), cross-checked against our existing vetted mocks in `public/data/mock_review_index/<unitId>.json` and `data/<unitId>.json` — **zero overlap** between Models and Unseen Mocks, **zero duplicated events** on Q1(a)/Q1(b).
2. **All 6 HistoryStep Playful Branding Touches:** `spineCode`, `archiveStampRef`, `archiveStampNote`, `ownerLostLine`, `retestCuratorNote`, `examinerWarning` (plus shared back-inside `bi-signoff`).
3. **Atlas / Feature Spread Plan** (monochrome Natural Earth `d3-geo` maps, Key Terms, Summits/Matrix, or Countdown pages) & target **exact page count** (`96p` or `104p`, strictly `<= 110p` for UK KDP £2.15 flat printing rate).
4. **2018–2025 Past-Paper Recency & Overdue-Topic Gate:** Before selecting Unseen Practice Paper questions for Books 6–17, cross-check every proposed prompt against `audits/paper1_past_paper_depth_audit.md`, `audits/paper2_past_paper_depth_audit.md`, `audits/paper3_past_paper_depth_audit.md`, and the latest live Pearson Edexcel papers (June 2024–2026+). **Ban direct 2024–2025 live-paper repeats** on Unseen Practice Paper slots; prioritise genuinely overdue or unexamined 2018–2025 specification topics. (Worked Models may still teach technique on classic or recent topics so long as they never duplicate an Unseen Mock prompt.)
5. **Verbatim Spec-Stem Law:** Every mandatory exam question stem (`Q1(a)/(b)`, `Q2`, `Q3/Q4/Q5/Q6`) MUST be drawn verbatim from the official Pearson Edexcel `1HI0` specification bullets (`public/data/specifications/<spec>.json`) — **never** ask a mandatory question stem on a narrow textbook sub-example that is not named in the specification (for example, ask about *"the Puritan challenge to the Religious Settlement"*, not *"the Vestments Controversy"*; *"English direct involvement in the Netherlands"*, not *"the Treaty of Nonsuch"* in the stem; *"Reagan and Gorbachev's changing attitudes"*, not *"Reagan–Gorbachev summit meetings"*). Textbook-named case studies belong strictly inside optional *"You may use..."* stimulus bullets or model answers.

---

## 2. Locked 2025/2026+ Edexcel 1HI0 Paper Blueprints (Hard-Fail Enforced)

| Paper | Duration / Marks | Exact Mandatory Structure | Key Hard-Fail Rules |
|---|---|---|---|
| **Paper 1 (10–13)** | `1 hr 20 mins` · `52m` (+4 SPaG Q5/6) | `Q1(a) [2]` + `Q1(b) [2]` · `Q2(a) [8]` + `Q2(b) [4]` · `Q3 [4]` · `Q4 [12]` · **`EITHER Q5 OR Q6 [16+4]`** | `Q1(a)` & `Q1(b)` must test **two distinct features/topics**. Zero legacy `"Describe two features"`. |
| **Paper 2P (P1–P5)** | `55 mins` (of `1 hr 50 mins`) · `32m` (0 SPaG) | `Q1(a) [4]` + `Q1(b) [4]` · `Q2 Narrative [8]` · **`Q3: Pick 2 of 3 [8+8]`** | `Q1(a)` & `Q1(b)` must test **two completely separate events** (different years, `<0.35` token overlap). Each Q3 option isolates **one** event before `"for"`. Clean single-focus Q2 narrative stems. **Zero SPaG.** |
| **Paper 2B (B1–B4)** | `55 mins` (of `1 hr 50 mins`) · `32m` (0 SPaG) | `Q1(a) [2]` + `Q1(b) [2]` · `Q2 Explain why [12]` · **`EITHER Q3 OR Q4 [16]`** | `Q1(a)` & `Q1(b)` must test **two distinct features/topics**. Explicit `OR` divider between Q3 and Q4. **Zero SPaG.** |
| **Paper 3 (30–33)** | `1 hr 30 mins` · `52m` (+4 SPaG Q3d) | `Q1 Inference [4]` · **`EITHER Q2(a) OR Q2(b) Explain why [12]`** · `Q3(a) [8]` · `Q3(b) [4]` · `Q3(c) [4]` · `Q3(d) [16+4]` | **Mandatory choice of two distinct 12m `"Explain why"` prompts (`Q2(a) OR Q2(b)`)** — NEVER `"No Optional Questions"` or single compulsory Q2. |

---

## 3. Hard-Fail Automated Gates (Built into `generate_kdp_rapid_revision_book.mjs`)

1. **Exam Authenticity Gate (`scripts/audit_kdp_exam_authenticity.cjs`):**
   - Runs automatically inside `compileBook()` **before Puppeteer PDF export** (and standalone via `--all` / `--unit=<unitId>`).
   - Hard-fails on: duplicate/overlapping Q1(a) & Q1(b) topics or shared years; missing Paper 3 `Q2(a) OR Q2(b)` choice; outdated durations (`1h 45m`, `52m`, `1h 20m` for P3); SPaG claims on Paper 2; clunky double-noun Q2 or bundled two-event Q3 stems; out-of-window years (`cme_new <= 1995`, `weimar <= 1939`, `eee <= 1588`, `cold_war <= 1991`); parentheses `(...)` or banned AI-sheen words inside `>= 8m` `.md-answer` essays; repeated stems between Models and Unseen Mocks; and **any mismatch** against `data/kdp_book_mock_presets.json` or `public/data/mock_review_index/<unitId>.json`.
2. **Interior & Cover Print Gates:**
   - `0px` page & card overflow, `8.5 mm` blurt pitch (`8.4–8.6 mm`), footer clearance `>= 1.5 mm`, `0` whitespace gaps `> 14 mm` on `pp. 2–N`, exact `120/120` unique quiz Q&As, `0` stale page references, `0` banned strings (school identifiers, `The History Department`, `Pass 1`, `Pass 2`, `Chip:`).
   - Cover: pure empty white barcode box, back disclaimer `>= 6.35 mm` above trim, spine text margin `>= 1.59 mm` each side (`>= 79p`).
3. **Visual Inspection Gate:**
   - Render & inspect PNG previews of every modified/new page (`p.1`, spreads, atlas, exam technique, mock prompts, writing booklet, models, self-mark, cover) via `read_file` before upload.

---

## 4. Standing Tone & Editorial Guardrails (Books 6–17)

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
