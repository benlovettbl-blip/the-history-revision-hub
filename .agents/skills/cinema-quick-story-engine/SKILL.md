---
name: Cinema Quick Story Engine
description: Canonical publishing, 10-beat pacing, BBC Radio 4 narration, lesson-orienting b0 openers, commercial zero-portrait provenance, top-level 60s Quick Check, and multi-beat visual verification standard for authoring or upgrading Cinema Quick Stories across all GCSE and KS3 units on The History Revision Hub.
---

# Cinema Quick Story Engine (`SKILL.md`)

Use this skill whenever authoring, upgrading, or auditing **10-beat Dark-Room Cinema Quick Stories** (`data/quick_story_cinema/<unit_id>.json`, compiled via `scripts/compile_quick_story_cinema.mjs` and rendered via `scripts/components/render_cinema_quick_story.cjs` + `scripts/sync_visual_story_sheets.cjs`).

Reference template: `data/quick_story_cinema/edexcel_medicine.json` (`26` lessons, `260` beats).

---

## 1. The 10-Beat Narrative & Visual Architecture (v3 Spoken-Clarity Gold Standard)

1. **Voice, Cast Rotation & Spoken-Clarity Targets (Reference Pilot: `weimar_nazi_germany` + `scripts/audit_cinema_v3_clarity.cjs`):**
   - Audio stays **100% pure voice** with zero intro/outro brand jingles (instant `0:00` cold start + seamless auto-play cliffhanger endings across playlists).
   - Zero `"teacher"`, `"GCSE Pod"`, exam mark tariffs, or school names anywhere in spoken text, titles, or graphics.
   - **Rotating HistoryStep Revision Casts (`scripts/studio_voice_registry.mjs`):** Rotate between **Cast A** (`rev_female_modern_gb` `"Presenter A"` on `b0, b1, b3, b5, b7, b9`; `rev_male_northern_gb` `"Presenter B"` on `b2, b4, b6, b8`) on odd Key Topics (KT1 & KT3) and **Cast B** (`rev_female_scottish_gb` `"Presenter A"` + `rev_male_modern_gb` `"Presenter B"`) on even Key Topics (KT2 & KT4).
   - **Phone-in-Pocket + On-Screen Clarity:** Keep `avgWps <= 14.5`, `maxSentWords <= 24`, `Reading Age <= 14.5`, and **zero camera-only deictics** (`zoom in`, `this photo`, `shown here`, `look closely`) so every lesson works identically on headphones in a pocket or on screen. Keep all Grade 9 names, dates, and causal turning points intact using plain short clauses.
   - **Pre-TTS Gate:** Always run `node scripts/audit_cinema_v3_clarity.cjs <unit_id>` before Batch TTS compilation so spoken numbers/stats align with `graphics[]` and `0` deictics slip through.
2. **`b0` — Orient the Pupil Before Zooming (`18–28 words`, `scale: 1`):**
   - When pupils press **Play Step**, the cover title hides immediately. `b0` MUST orient them cleanly to **when, where, and what big enquiry question the lesson is answering**, then introduce the opening visual naturally (`pauseBeforeSec: 0.12`, `pauseAfterSec: 0.16`).
   - **STRICTLY ZERO SPOKEN `"Source A"`–`"Source F"` LABELS** anywhere in `beats[].text` or `beats[].ttsText` (`Source A` / `Key Evidence` belongs strictly on the visual badge/card, never read aloud as *"Source A — ..."*).
3. **`b1` — Deep Scene Immersion (`32–42 words`, zoomed `scale: 1.52–1.68`):**
   - Enter the opening historical scene through concrete sensory detail (`<short pause>` mid-beat).
4. **`b2`–`b6` — Balanced Alternating Narrative (`34–44 words`, `driftScale: 1.13–1.14`):**
   - Keep sentences crisp and spoken-ready (`avgWps <= 14.5`, max sentence `<= 24w`).
   - Hand-target `(originX, originY)` via **Eyes-First** `read_file` inspection of every plate (zero generic `(50, 48/50)` defaults unless centred composition genuinely demands it).
   - Add selective `midImage` (`midAtFrac ~ 0.55–0.58`) when a beat pivots between two concrete historical moments/records, and whenever a beat introduces a major named historical leader or turning-point event ensure they appear in a verified archival action/conference scene rather than remaining unseen.
5. **`b7` — Three-Way Synthesis / Contrast (`scale: 1.12`, `compareImages[3]`, `strip3.rows[3]`):**
   - Compare 3 distinct visual panels side-by-side; pair with `graphics[6]` (`type: 'strip3'`) defining **`rows: [row1, row2, row3]`** (never `cards`).
6. **`b8`–`b9` — Pull-Back Verdict & Right-Hand Exam Transfer Finale (`isPullBack: true`, `scale: 1`, `image: cover.image`, `verdict3.cards[3]`):**
   - Renderer handles `b8` (focuses Card 1) -> `b9` (reveals Cards 2 & 3 on spoken keyword cues without flicker, then replaces the right-hand photo with the large clickable **`🎯 EXAM QUESTION` / `✍️ Have a Go at This Xm Exam Q →`** card linked to the lesson's matched non-source exam stem).
   - `sync_visual_story_sheets.cjs` prioritizes **non-source causal/narrative/judgement stems** (`Explain why...`, `Write a narrative account...`, `Explain two consequences...`, `How far do you agree...`) and hard-bans any stem referencing unseen Sources/Interpretations/Passages.
   - **Thematic / Overview Lessons:** `variant: "thematic_change"`, weighing Change / Impact + Continuity / Limitation + Key Factors.
   - **Historic Environment / Source Utility Lessons:** `variant: "source_utility"`, `cards` kickers strictly `['CONTENT', 'PROVENANCE', "WHAT'S MISSING"]`, developing ONE sharp provenance angle deeply (never a shallow NOP list).

---

## 2. Visuals, Phonetics, Graphics & Interactive Assessment

1. **Zero Portraits, Zero Repeats & 100% Commercial Provenance (`--strict-visuals`):**
   - Zero static head-and-shoulders portraits anywhere in `b0`–`b9`, `midImage`, `compareImages`, or the 6-Card Sheet.
   - Zero anachronistic modern photos/signs in historical beats; zero image repeats across `b2`–`b6` and zero reuse of `b0` hero image in `b2`–`b6`. Aim for `>= 7–8` unique images per lesson, each appearing in at most `2` lessons unit-wide.
   - Every plate MUST be commercially cleared (`Public Domain`, `CC0`, `CC BY 4.0`, `CC BY-SA`, `OGL v3.0`) in `scripts/master_rights_database.json` and compiled via `scripts/generate_rights_register_pdf.cjs`. Never duplicate `"Wellcome Collection"` / `"CC BY"` in manual `sourceMeta` (compiler appends license metadata automatically).
2. **Restricted Medicine Graphic Schema:**
   - Use ONLY the 6 verified card types: `pair` (symbol connectors `'↓'`, `'→'`, `'+'` ONLY — zero `'VS'` or verbose text), `clash` (plain text in `top.sub` or simple `top.num`), `hero_actions`, `hero_bullets`, `strip3` (`rows[3]`), and `verdict3` (`cards[3]`).
3. **Top-Level `lesson.quickCheck[3]` & Beat Chapters (`b.label`):**
   - Every lesson MUST define top-level `quickCheck` (array of **3** items `{ q, opts: [3 strings], ans: 0..2, fb }`, varying correct option index `0`/`1`/`2`) so `#qc-modal` works cleanly.
   - Every beat MUST define a short chapter `label` (`"1. ..."`, `"2. ..."`) so beat-dot hover tooltips never fall back vaguely.
4. **Spoken Pronunciation & Date-Range Safety (`b.ttsText` + `spoken_date_normalizer.mjs`):**
   - Keep clean academic spelling in `b.text` for subtitles, and add `b.ttsText` whenever TTS could stumble on proper nouns, shibboleths, or Roman numerals (e.g. `"Leman Street"` -> `"Leeman Street"`, `"JPs"` -> `"Justices of the Peace"`, `"Henry II's"` -> `"Henry the Second's"`, `"4d"` -> `"fourpence"`).
   - **Unit-Wide Consistency Across All 10 Beats (Including `b8`/`b9`):** Run an automated pre-compile grep over `(b.ttsText || b.text)` across ALL beats (`b0`–`b9`, never forgetting pull-back `b8`/`b9`) so non-English names (`Diem` -> `Zee-em`, `Hue` -> `Hway`, `Thieu` -> `Tyoo`) never switch pronunciation between voices, and always spell out multi-day date ranges in `b.ttsText` as spoken ordinals (`"the first and second of November"`, `"the twenty-ninth and thirtieth of April"` — never raw `"1–2 November"` or `"1 and 2 November"`).

---

## 3. Small-Batch Compilation & Multi-Beat Audit Workflow

1. **Author in Small Batches (4–5 Lessons / 1 Key Topic per pass)** so every script beat, focus point, and image receives full visual attention without context fatigue or wasted TTS spend.
2. Back up target `data/quick_story_cinema/<unit_id>.json` + `data/<unit_id>.json` before edits, verify with `node scripts/compile_quick_story_cinema.mjs <unit_id> --dry-run --strict-visuals`, then compile + auto-sync Cloudflare R2 + `node scripts/sync_visual_story_sheets.cjs <unit_id>`.
3. Spot-listen directly to newly rebuilt MP3s via `read_file`, capture Puppeteer screenshots across multiple beats (`b0`, `b1`, `b3`, `b7`, `b9`, `390x844` mobile, `#qc-modal` open, and 6-Card Sheet) via `read_file`, and pass `verify_images.cjs`, `verify_sanitization.cjs`, and `npm run build` before committing.
