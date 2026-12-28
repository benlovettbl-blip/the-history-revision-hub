# `russia_china_revolutions` — 4-Leg Autonomous Relay State & Completion Report

- **Overall Status:** `IN PROGRESS — Leg 2/4 COMPLETE · Spawning Leg 3/4`
- **Protocol:** [russia_china_revolutions_relay_protocol.md](file:///c:/Projects/historystep/.agents/russia_china_revolutions_relay_protocol.md)
- **Unit ID:** `russia_china_revolutions` (*Revolutions of the East: Russia & China, 1900–1976*, 6 enquiries, Year 9, `ks3_standard: "v3"`)
- **Canonical Route:** `/ks3-russia-china-revolutions` *(already covered by `/ks3-*` in `public/_headers`; do NOT add a new `_headers` rule)*
- **Milestone:** **Stage 2 Unit 7 — Final KS3 Unit (`23 / 23 = 100%` of KS3 Master Roadmap)**
- **relay_model:** `gemini-4-neon-high`
- **Narrative Prose SHA-1 Lock:** `827838c7036e84b4475f816e7907367f9cca3516` *(30 `narrative_blocks` across 6 Year 9 enquiries — verified post-Pass #1 & post-Open-Drawer QA)*

---

## Final Completion Report
*(Populated automatically by Leg 4 at completion.)*

---

## 4-Leg Relay Progress

| Leg | Scope | Conversation ID | Status | Commit | Double-Check |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1/4** | Step 0 + Waves 1–2 Authoring, GIS Maps, Eyes-First Visuals + 480w Thumb, Open-Drawer QA (`$0` TTS) | `f9e4b0d0-487a-48d7-a6c6-3277a732145b` | `COMPLETE` | `3281355ef` | Pass #1 COMPLETE (26/26 red-team + 2 Open-Drawer UI schema fixes) |
| **2/4** | Wave 3: Studio TTS, Literary Audio, Core v2 Workbook + MS + Full-Colour Textbook + Retrieval + Bib, PNG QA, R2 Sync | `7ca0c785-21a4-4216-93c2-8e569cfc1f2f` | `COMPLETE` | *(recording after scoped commit)* | Pass #2 COMPLETE (10/11 red-team + 3 early Eyes-First PNG fixes) |
| **3/4** | Waves 4–5: Core + Deep Wiring (`DW:8/8`), Tours + Lyria 3.5 Trailer + GIS Maps, 6 Cinema Stories, 6 Museum V2 Exhibits + Audio, R2 Sync | `LAUNCHING` | `QUEUED` | — | Pass #3 PENDING |
| **4/4** | Independent Deep QA, Live R2 HTTP 200, Multi-Surface Chromium QA, `23/23` Tracker Sync, Pre-Push Gate & Release | `PENDING` | `QUEUED` | — | Pass #4 PENDING |

---

## Adversarial Red-Team Defect Log (Passes #1–#4)

- **Pass #1 (Leg 1 — Prose, Pedagogy & Open-Drawer UI — Subagent `94c7930b-05f3-4d1c-a371-c2d94539f014`, `Orchestrator (Neon)`):**
  - **5 CRITICAL defects found & fixed:** (1) Quiz answers clustered 95% on Option A → deterministic `5A/5B/5C/5D` rotation across all 6 × 20-Q lessons; (2) L1.2 `"marched east"` → `"marched west"`; (3) L6 Source E `"Henan (1955)"` anachronism → `1950–1960` / `1958 commune orders`; (4) synthetic composite quotes in 6 sources & spliced Akhmatova quote → separated brief `CDPA s.30(1ZA)` Akhmatova exchange and converted summary sources to transparent unquoted archival/historiographical summaries; (5) `stage_hook_map` hotspot pins drifted 3–5.4% in L1/L3/L4/L5 (+ missing L5 `spot-1` `date`) → locked to exact SVG `<circle>` `%` coordinates.
  - **12 MODERATE defects found & fixed:** Removed invented middle initials; corrected L5.5 Gang of Four timing (`"A month later, rival leaders and army guards"`); added 13-day Old/New Style calendar gloss in `[1.3]`; fixed `[3.1]` Sun Yat-sen/Puyi chronology & L3 Q2 distractor; fixed L1 Do Now Q8 stem; fixed mis-staged L1 Q20 & L4 Q19; replaced 1954 Metro photo with 1938 Revolution Square Metro (`CC BY 4.0`), pixelated Mao portrait with crisp 1950 portrait (`PD`), blurry Mukhina shot with sharp daylight monument (`CC BY 4.0`), and square L4 banner with horizontal 1953 Anshan steelworks banner (`PD`), deleting 2 orphan unused JPGs; integrated Alexandra Kollontai in L2 Source E & replaced low-res Soong Ching-ling card with `Chinese Rural Women (1950 Marriage Law)`; corrected Timeline `era_2` (`1918–1939`) & chronological order of `rcr_ms_5`/`rcr_ms_6`; resolved 3 subtle GIS map label overlaps (`L2 Moscow`, `L3 EAST CHINA SEA`/`Zunyi`, `L4 Anhui Province`) and re-verified PNGs; stripped 4th-wall Modern View commentary from Literary Companion Story 6 (John Reed's 1917 extract).
  - **9 MINOR/POLISH defects found & fixed:** UK `"emphasise"`, removed internal dev jargon from `teacher_guidance.overview`, smoothed cold-read prose phrasing, aligned L3 Source E title, refined L4C/L5A/L5B visual captions, and aligned L4 objective law name.
  - **Wave-2 Open-Drawer Headless Chromium QA catches (fixed & visually re-verified via `read_file`):**
    1. Converted L2 (`scale`), L3 (`continuity`), L4 (`ripple`), L5 (`clash`), and L6 (`matrix`) `concept_widget` objects from generic `nodes` to native `visual_organiser_engine.js` schemas (`bars`, `shift_nodes`+`continuity_anchor`, `bands`, `sides`+`rows`, `cards`). Verified open drawers across L1, L2, L4, L6 (`0` console errors, `3/3` steps rendered cleanly).
    2. Aligned L2–L6 `workbook_recto` keys (`svg_url`+`significanceRows`, `image`+`xPct`/`yPct`+`closingPrompt`, `events`+`bottomSource`, `splitColumns`+`rings`, `extracts`+`auditRows`+`colHeaders`) to match `ks3_thinking_lab_preview.js` & `render_core_ks3_workbook.cjs`, and registered `russia_china_revolutions` in `scripts/audit_ks3_scaffolding.cjs` (`22/22 units, 0 errors`). Visually verified L4 blank `d3-geo` China outline map + matrix, L5 Source A poster halo, and L6 Historian Audit grid (`0` console errors, `0` 404s, `0` `.further-primary-sources-section` bottom dumps).
- **Pass #2 (Leg 2 — Print Suite, Blank Map, Parity & PNG QA — Subagent `26858a79-d534-4c9a-a2f8-15fc8148e0ec`, `Orchestrator (Neon)`):**
  - **Early Eyes-First PNG catches (fixed pre-Pass #2):** (1) Workbook p. 1 diptych badge #2 wrapped to 2 lines and clipped the dark credit strip → shortened both badges to 1 crisp line (`1. Petrograd Street Barricades (Feb 1917)`, `2. Proclaiming the PRC, Beijing (1949)`) + 1-line p. 16 back-cover kicker; (2) Workbook p. 14 Find #6 `mysteryPrompt` spoiled Exhibit #6 & Exhibit #2 names → rewritten to spoiler-free visual clue; (3) Canonical 6-card `visual_story_sheet` upgrade (with unique `card[5].img` & `<= 36`-char card headings) and `enquiry`/`enquiry_question`/`enquiryQuestion` tightened to `<= 15w` across L3, L4, L6 (`$0.00` TTS, zero prose SHA-1 drift).
  - **4 CRITICAL defects found & fixed:** (1) Stale `data.js`/`database.json` & textbook PNGs missing 60 `.date` fields → full `sync_unit.cjs` + `compile_master_textbook.cjs` + fresh PNG re-verification; (2) Visible `x = -2` left clip-box line slicing blank China outline SVG (`rcr_l4_china_blank_outline_mono.svg`) → wrapped paths in `<clipPath id="rcr-map-clip">` (`0..680 × 0..265`) + re-rendered clipped `.webp` and visually re-verified `wb_p09.png`; (3) 13/24 Literary Companion "Word Whispers" absent from story prose → replaced with 24/24 verbatim prose terms (`$0.00` TTS) + verified all 4 bold/underlined in `lc_p02.png`; (4) Canonical `lessons[0..4].workbook_recto` spoilers/fact-leaks synced 1-to-1 with clean printed workbook + aligned L5 `ks3_scaffolding` hotspot ordering.
  - **4 MODERATE defects found & fixed:** (5) Mark Scheme `Pages 15–16` bug (Page 16 is Back Cover) fixed universally in `render_all_ks3_workbook_markschemes.cjs` (`Page 15` ×6, `0` `Pages 15–16` hits); added `STEP 2 • WEIGHING BOTH INTERPRETATIONS` heading to Workbook p. 13 + aligned Mark Scheme L6 column headers; connected Enq 3 (p. 7) Q1 explicitly to the 4 May 1919 student leaflet; (6) Removed relic-name spoilers from `curatorDebate.claimA`/`claimB` on Workbook p. 14 (`src/data/unit_relics.js`); (7) Aligned all 9 stage dates (`b.date` + parenthetical `b.title` on L1.4 `Apr–Aug 1917` & L6.2 `1928–1976`) and added 30 balanced `S1–S5` `quizFallbacks` to `master_textbook_registry.cjs` for Textbook p. 16; (8) Verified Retrieval Companion `quiz_pack.html` (`8/8 ✅ OPTIMAL`, `70/70` Q parity).
  - **2 MINOR polish items fixed:** Enlarged Enq 5 p. 11 poster to `55mm` with whiteboard Pinyin cue in Q1; harmonised Literary Companion `short_tab_title` labels with Workbook Back Cover.
- **Pass #3 (Leg 3 — Core/Deep Wiring `DW:8/8` & Flagship Media):** Pending
- **Pass #4 (Leg 4 — Final Release Auditor, Live R2 & Multi-Surface QA):** Pending

---

## Live R2 & Audit Verification Summary

### Leg 1 (Step 0 + Waves 1–2 — `$0.00` Paid TTS)
- **Pedagogical Research Brief:** `.agents/deep_research_ks3_russia_china_revolutions_pedagogy.md` mirrored to `G:\My Drive\Antigravity Projects\Deep Research\deep_research_ks3_russia_china_revolutions_pedagogy.md`.
- **Visual Inventory & GIS Maps:** 49 Eyes-First commercial-cleared archival plates + 7 zoomed Natural Earth 1:50m `d3-geo` SVG/WebP maps (including 100% blank monochrome outline `rcr_l4_china_blank_outline_mono.svg`, 41 country paths, `0` `<text>`/`<circle>` labels) + `480px` WebP dashboard thumb `public/images/thumbs/russia_china_revolutions.webp` — all 57 logged in `scripts/master_rights_database.json`.
- **Wave-2 Automated CLI Gates (`19 / 19 PASS`, `0` Failures):**
  - `audit_readability.cjs --strict --language-strict`: `0` violations (`Avg 14.2 w/s`, `88 w/blk`, `FK 12.6`, `ProseFK 12.2`, `3+syl 9.3%`)
  - `audit_narrative_craft.cjs --strict`: `PASS` (`30` blocks, `hooks=10`, `P2twists=8`, `quotes=10`)
  - `audit_ks3_writing_engine.cjs --strict-v3`: `PASS` (`0` violations, `6/6` oracy, `6` distinct second-order skills)
  - `audit_ks3_scaffolding.cjs`: `PASS` (`22/22` units, `0` errors)
  - `audit_narrative_question_answerability.cjs --strict`: `PASS` (`30/30` stages)
  - `sync_spotlight_stage_answers.cjs --audit`: `PASS` (`30/30` fresh hashes, `0` parentheses)
  - `lint_source_fidelity.cjs`, `audit_unit_hygiene.cjs --strict`, `cold_open_engine.cjs --audit --strict`, `audit_donow_grounding.cjs`, `verify_curriculum_facts.cjs`: all `PASS` (`0` errors/warnings)
  - `verify_images.cjs`, `npm run audit:provenance`, `npm run audit:maps`: all `PASS` (`0` duplicates, `0` broken, `0` AI/IP issues)
  - `audit_literary_companions.cjs`: `PASS` (`6/6` stories, 3-Voice Literary Diet, zero post-1956 copyright)
  - `audit_quiz_distractor_lengths.cjs --strict` & `audit_quiz_semantics.cjs`: `PASS` (`StrictL 5%`, `>=1.5x 0%`, exact `5A/5B/5C/5D` per lesson, `0` hard fails)
  - `verify_living_timelines.cjs` (`4` eras, `18` milestones) & `verify_unit_freshness.cjs` (`100%` fresh): `PASS`

### Leg 2 (Wave 3 — Studio TTS, Canonical Print Suite, PNG QA & R2 Sync)
- **Narrative Prose SHA-1 Lock:** Verified `0` bytes changed in `narrative_blocks[i].text` (`b6f341d774af7397b1b06f380ffb52e79ceeaecf`, 100% byte-identical to Leg 1 commit `3281355ef`).
- **Gemini Studio TTS (`114` MP3s, `0` Edge Fallbacks):**
  - `30/30` narrative blocks (`British Female Historian`) + `6/6` Cold-Open prologues + `timings.json` + `audio_hashes.json` + `prologue_hashes.json`
  - `30/30` written sources (`17F/13M` Studio Historian) + `timings.json` + `audio_hashes.json`
  - `42/42` Visual Story Sheet clips + `audio_hashes.json`
  - `6/6` Literary Companion stories (`r0..r5.mp3`, `3M/3F` Studio Historian) + `timings.json` + `audio_hashes.json`
- **6 Unseen Commercial-Cleared Museum Relics (`public/images/russia_china_revolutions/museum/`):** `rcr_mus_01_kerenki_1917.jpg` (PD), `rcr_mus_02_soviet_bread_ration_card.jpg` (PD), `rcr_mus_03_sun_yatsen_1912_coin.jpg` (CC BY 3.0), `rcr_mus_04_marriage_cert_1951.jpg` (PD), `rcr_mus_05_mao_badges_1968.jpg` (CC0), `rcr_mus_06_china_ration_coupon_1962.jpg` (CC BY-SA 3.0) — all Eyes-First inspected, logged in `scripts/master_rights_database.json` (`63` unit sources, `commercial_use_permitted: true`), and registered in `src/data/unit_relics.js` (`2:2:2` `isMatch`, `isSynthesisExhibit: true` on `rcr_06`, `0` lesson-image overlap).
- **Full Canonical Print Suite (`13` PDFs verified via `pdf-parse`, `0px` DOM overflow):**
  - Core KS3 v2 Pupil Workbook: `16p` (`3167 KB`, `16/16 ✅ OPTIMAL`, `98%` fill, `0px` overflow) + `6×2p` lesson slices (`lesson_01..06_workbook.pdf`)
  - Page-Matched Teacher Mark Scheme: `13p` (`1131 KB`, `0` empty rubric cells, `Page 15` ×6)
  - Full-Colour Master Classroom Textbook (compiled AFTER `sync_unit.cjs`): `16p` (`2880 KB`, `30/30` verbatim blocks, `30` balanced `S1–S5` quiz Qs, `audit:textbook-pure` `PASS`)
  - Gen-2 Retrieval Companion + Answer Key: `8p` (`1019 KB`, `8/8 ✅ OPTIMAL`, `70` Qs) + `3p` Answer Key (`348 KB`) + interactive `retrieval_answers.html`
  - v3 Magazine Literary Companion Booklet: `8p` (`2084 KB`, `0px` overflow, `24/24` verbatim Word Whispers)
  - Standalone Source Bibliography: `8p` (`675 KB`)
- **Cloudflare R2 Sync (`0` Failures):** `npm run sync:audio:r2` (`117` uploaded, `0` failed) & `npm run sync:pdfs:r2` (`22` + `7` delta uploaded, `0` failed).
