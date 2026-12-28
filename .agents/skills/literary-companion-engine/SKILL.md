---
name: Literary Companion Engine
description: Unified KS2 & KS3 Home Read-Aloud & Literary Companion Engine enforcing the 3-Voice Literary Diet (Lacey-style True Micro-Stories, Public-Domain Classic Literature/Verse/Myth, and Intimate Eyewitness Voices), age-calibrated oral readability ceilings, SEND visual ergonomics, zero-marking classroom accountability, Studio Cast TTS synchronization, and Optional Saddle-Stitch Anthology PDF Booklets.
---

# KS2 & KS3 Literary Companion Engine

## Trigger
Activate this skill whenever authoring, upgrading, validating, syncing, or compiling **Literary Companions** (`guided_reading` arrays across all 20 KS2 & KS3 units, `src/guided_reading.js`, `scripts/audit_literary_companions.cjs`, `scripts/sync_literary_companion.cjs`, `scripts/sync_guided_reading_studio_audio.mjs`, or `scripts/render_literary_companion_booklets.cjs`).

---

## 1. Strategic Scope & Dual Delivery Formats
1. **Strictly KS2 & KS3 Only (`26` Units • `159` Lessons • Ages 9–14):**
   - Every lesson across all 12 KS2 units (`77` lessons) and all 14 KS3 units (`82` lessons) MUST have a 1-to-1 matched `guided_reading[i]` Literary Companion.
   - GCSE (Key Stage 4) units (`edexcel_medicine`, `eee`, `gcse_cold_war`, `cme_new`, `weimar_nazi_germany`, `usa`, etc.) MUST NOT carry `guided_reading` arrays or `literaryAnthology` catalog entries.
2. **Digital-First Studio + 1-Sheet Offline Homework Print:**
   - The interactive web reader (`src/guided_reading.js`) provides zero-login QR sharing, SEND tint/font/size controls, tap-to-hear vocabulary phonetics, sentence-by-sentence Studio Cast UK audio, 3-question tap-to-check MCQs, and a clean `@media print` 1-Sheet A4 Homework Print layout (with QR code + `Parent/Carer Initials: ______` box).
3. **Optional Saddle-Stitch Magazine Anthology PDF Booklet Engine (`scripts/render_literary_companion_booklets.cjs` v3):**
   - Alongside Digital-First + 1-Sheet Print, each of the 26 KS2 & KS3 units compiles a pupil-first **Home Reading & Tutor-Time Magazine Anthology** (`public/units/<unit_id>/literary_companion.html`, `units/<unit_id>/literary_companion.html`, and `public/pdfs/<unit_id>_literary_companion.pdf`), backed by `data/literary_companion_editorial.json` (mirrored to `public/data/literary_companion_editorial.json` with `eraSceneSetter`, `coverHook`, `coverStyle`, `coverFocalPos`, `coverQuote`, `coverSpeaker`, `coverPick`, `teaser`, `printCredit`, `sceneLead`, `sparkSummary`, `tone`) and surfaced under `"OPTIONAL ANTHOLOGY"` in `src/data/unit_resources_catalog.js` (`literaryAnthology`).
   - **Magazine/Editorial Standard (No Worksheet/Compliance Clutter):**
     - **Front Cover (`p. 1` — Cover v3.2.1 Cinema Hero & Voice Mosaic):** Seamless left-to-right HistoryStep gradient blend across four collectable era palettes (`poster_crimson`, `museum_gold`, `atlas_teal`, `dispatch_cobalt`, plus solemn slate on `the_shoah`) with concise `coverHook` (`<= 125` chars), paired underneath with an asymmetric 5/6/7-card floating mosaic of verbatim per-story `coverQuote` lines across three registers (`Playfair Display` lead, `Outfit` modern, italic `Lora` diary) and selective `**word pops**` (1–3 words max; speech marks strictly on direct speech/diaries/poems/primary extracts). Zero `Step 1/2/3` admin boxes, zero `Date & Initials` columns, and zero front-cover name forms.
     - **Inside Front Cover (`p. 2` on `12p`/`16p`):** `"Step Into [Era]"` atmospheric scene-setter + Master Audio QR + spoiler-free 1-line `"Meet the Voices"` teaser cards (replaces dry provenance citations and 14-card vocabulary walls).
     - **Story Pages (Narrative Supremacy):** Two-zone spread (`126mm` main story column at `11.4–14.0pt` `Lora` serif on `#fdfaf3` warm cream with `3`-line `Outfit` drop cap + `55mm` outer companion margin with artwork plate, borderless `Word Whispers` glosses, and `Listen Aloud` QR) + relaxed `"After You Read · Spark a Chat"` footer (zero compliance checkboxes).
     - **Back Matter & Solemn Dignity (`the_shoah`):** Cohesive `"Story Detective"` quiz spreads (`pp. 10–11` on `12p`, `pp. 14–15` on `16p`, `p. 7` on 5-story `8p`) and clean Back Cover `"For Families & Tutors: Spark a Chat"` + Answer Key + micro `7.55pt` Archival Credits colophon + discreet bottom `Reader / Tutor` nameplate. `the_shoah` enforces `tone: 'solemn'` (`Witnesses of the Era`, `Reflect & Remember`, `Pause & Reflect`).
     - **Hard Print & Freeze Gates:** Self-hosted fonts via ephemeral `127.0.0.1` server, `0px` DOM overflow, `scrollWidth <= clientWidth + 1` horizontal check, `0` active classroom freezes (`FROZEN_UNITS = new Set()`; all KS3 desk-copy freezes lifted 26 Dec 2026), and `pdf-parse` physical page count assertion:
       - **5-Enquiry Units (`7` KS3 units) -> `8` Pages (`pdf.numpages === 8`)**
       - **6-Enquiry Units (`13` KS2/KS3 units) -> `8` Pages (`pdf.numpages === 8`)**
       - **7-Enquiry Units (`5` KS3 units) -> `12` Pages (`pdf.numpages === 12`)**
       - **11-Enquiry Unit (`ks2_ww2`) -> `16` Pages (`pdf.numpages === 16`)**
4. **Canonical Source of Truth & Clean `/reading/<slug>/` Permalinks:**
   - Author via `data/literary_companions/<unit_id>.json` and sync into `units/<unit_id>/data.js` (`public/units/<unit_id>/data.js`, `data/<unit_id>.json`, `public/data/<unit_id>.json`, `public/data/database_index.json`, and `public/database.json`) using `node scripts/sync_literary_companion.cjs <unit_id>` followed by `node scripts/build_database.cjs`.
   - Every companion automatically receives a clean human-readable permalink `/reading/<slug>/` (via `getReadingSeoSlugList` / `buildCleanReadingPageTitle` in `src/data/seo_routes.js`), pre-rendered into `dist/reading/<slug>/index.html` and added automatically to `sitemap.xml` during `npm run build` with a story-first `<title>` and `og:title` (`<Book Title> (<Author>) — Read-Aloud Companion`) so pasting into Edge/Teams/Word/WhatsApp unfurls the poem/story title rather than the site name, while keeping legacy `/?view=reading&unit=<unit_id>&lesson=<1..N>` homework links 100% backward-compatible.

---

## 2. The 3-Voice Literary Diet (Zero Fake Fiction • Zero Dry Statutes)
1. **Strictly Zero Invented Historical Fiction:** Never invent fictional characters, composite children, or made-up plot twists (*"Cite-or-Silence"*).
2. **Strictly Zero Dry Legal Statutes:** Acts of Parliament, diplomatic clauses, and bureaucratic reports belong in Classroom Layer 3 Source Scrutiny—never in home family read-alouds.
3. **Mandatory Unit Rotation Across Three Authentic Voices:**
   - **`storied_micro_history` ("True Historical Story" — Robert Lacey Craft Mode):** 100% original Hub prose telling a vivid, 100% factual micro-story about real historical people. Must follow four craft beats: (a) immediate human scene hook, (b) concrete sensory period hinterland, (c) conversational oral rhythm weaving 1–2 short authentic quotes, and (d) lingering human closing beat.
   - **`verbatim_literature` ("Classic Literature, Myth & Verse" — Public Domain):** Out-of-copyright (pre-1900 / Public Domain) canonical literature, period poetry, epics, sagas, myths, or ballads (*Beowulf*, Homer, *1001 Nights*, *Popol Vuh*, Chaucer, Shakespeare, Blake, Dickens, Wilfred Owen, Banjo Paterson). Wrap verse stanzas in `<div class="reading-stanza">...<br>...</div>` so poetic lineation and TTS breath pauses are preserved. Never reproduce post-1925 copyrighted novels.
   - **`intimate_eyewitness` / `adapted_primary` / `verbatim_primary` ("Eyewitness Diary, Letter & Speech"):** Personal human letters, diaries, memoirs, and spoken broadcasts (Samuel Pepys, Vindolanda birthday tablet, Olaudah Equiano, Vera Brittain, Mordechai Anielewicz). *(Note: `the_shoah` preserves authentic survivor/eyewitness dignity across all enquiries.)*

---

## 3. Age-Calibrated Oral Readability Ladder
Every companion MUST pass `npm run audit:literary` (`node scripts/audit_literary_companions.cjs`) against these cohort ceilings:

| Cohort | Units | Word Budget | Max Avg Sentence | Max Single Sentence | Target FK Grade | `vocabVault` |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **KS2** (Y5–6) | 8 `ks2_*` units | `145–205w` | `<= 15.5w` | `<= 25w` | `4.0 – 7.5` | 4 terms + `pronunciation` |
| **Year 7** | `water_and_sanitation`, `medieval_england` | `185–255w` | `<= 18.0w` | `<= 28w` | `6.0 – 9.0` | 4 terms + `pronunciation` on hard names |
| **Year 8** | `monarchy_religion_power`, `first_british_empire`, `industrialisation_and_empire`, `second_british_empire`, `australia` | `200–275w` | `<= 19.5w` | `<= 30w` | `7.0 – 10.0` | 4–5 terms |
| **Year 9** | `great_war`, `great_war_part2`, `the_shoah`, `cold_war`, `post_war_britain` | `215–310w` | `<= 21.5w` | `<= 34w` | `7.5 – 11.0` | 4–5 terms |

---

## 4. Required Schema Fields Per Companion
Each item in `guided_reading` MUST include:
- `lesson_index` (`0..N-1`), `lesson_id`, `lesson_label` (`"Enquiry X"`), `short_tab_title` (`<= 28 chars`)
- `literary_mode`: `"storied_micro_history"` | `"verbatim_literature"` | `"intimate_eyewitness"`
- `provenance_tier`: `"storied_micro_history"` | `"verbatim_literature"` | `"verbatim_primary"` | `"adapted_primary"` | `"scholarly_summary"`
- `source_type`, `source_type_label`, `book_title`, `author`, `provenance_note`, `author_context`
- `cover_image` (verified via Step 0 Eyes-First `read_file` and registered in `scripts/master_rights_database.json` with `commercial_use_permitted: true`) + `cover_caption`
- `vocabVault`: 4–5 items `{ term, pronunciation?, def }`
- `extract`: Clean multi-paragraph narrative (`\n\n`) or `<div class="reading-stanza">` verse
- `parent_discussion`: 3 items `{ question, answer }` (Literal/Retrieval, Language/Inference, Big Question)
- `story_check`: 3 tap-to-answer multiple-choice items `{ question, options: [4 strings], correctIndex: 0..3, feedback }` testing the story itself
- `monday_cold_call`: `{ question, answer }` — 15-second Staff-Only classroom accountability check
- `studio_audio` (`/audio/reading/<unit_id>/r<idx>.mp3`) & `studio_voice_label`

---

## 5. Verification & Booklet Compilation Commands
```bash
node scripts/sync_literary_companion.cjs <unit_id>
node scripts/audit_literary_companions.cjs <unit_id>
node scripts/render_literary_companion_booklets.cjs <unit_id>
node scripts/sync_guided_reading_studio_audio.mjs <unit_id>
node scripts/verify_sanitization.cjs
```
