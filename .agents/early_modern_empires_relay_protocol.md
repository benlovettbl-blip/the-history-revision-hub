# HistoryStep — `early_modern_empires` 4-Leg Autonomous Overnight Relay Protocol

> **Created:** 28 December 2026 · **Unit ID:** `early_modern_empires` (*Gunpowder & Oceanic Empires, c. 1450–1750*, 6 enquiries, Year 8)  
> **State Tracker:** `.agents/early_modern_empires_relay_state.md`  
> **Canonical Route:** `/ks3-early-modern-empires` *(already covered by `/ks3-*` in `public/_headers` — do NOT add a new `_headers` rule!)*  
> **Status:** ACTIVE — PRE-AUTHORISED OVERNIGHT RUN

---

## 1. User Overnight Authorisation (Do NOT Stop Between Waves)

The user explicitly pre-authorised **autonomous end-to-end execution** of **Step 0 → Waves 1–5** for Stage 2 Unit 6 (`early_modern_empires`) overnight so they wake up to a completely finished, adversarially double-checked unit:
- Authorised: read-only research & briefing doc, authoring all JSON/sidecar/prose/quiz/vocab/source/literary files, downloading & Eyes-First inspecting commercial-cleared archival images, Historical GIS `d3-geo` SVG + WebP maps, **Gemini Studio TTS synthesis** (narration, prologues, sources, Literary Companion, Guided Source Tours, Lyria 3.5 scored Unit Trailer, Cinema Quick Stories, Museum V2 Audio Close-Looks), canonical print compiles (Workbook + Mark Scheme + slices + Full-Colour Master Textbook + Retrieval Companion + AK + Literary Companion + Source Bibliography), Cloudflare R2 audio & PDF sync, core + deep registry wiring, Headless Chromium QA, tracker syncs, and scoped local git commits (plus push ONLY if `npm run audit:pre-push` passes 100%).
- **Do NOT pause to ask the user for manual sign-off between waves.** Instead, **EVERY leg MUST pass a mandatory 2-Layer Double-Check Gate** before spawning the next leg:
  1. **Layer A — All Automated CLI Audits** (zero failures, zero skipped gates).
  2. **Layer B — Independent Adversarial Red-Team Subagent** (`invoke_subagent`, `TypeName: "research"`, `Model: "Orchestrator (Neon)"`) tasked with *finding defects* (not rubber-stamping). Fix every valid defect found, re-run affected audits, log every fix in `.agents/early_modern_empires_relay_state.md`, commit scoped files locally, and hand off to the next leg.

---

## 2. Strict Workspace Containment & Git Safety Guardrails

Unstaged sibling-chat files (`cme_new`, KDP scripts/docs, `public/data/viva_manifests/`, `src/data/mobile_webp_maps_manifest.js`, etc.) and commit `84ee26d8b` exist in the working tree.
1. **NEVER** run `git add -A`, `git add .`, `git reset --hard`, or `git checkout -- .`.
2. **ONLY** stage and commit explicit `early_modern_empires`-scoped files (plus the specific shared registries and trackers modified for `early_modern_empires`).
3. **NEVER** edit, revert, format, or commit `cme_new`, KDP, `viva_manifests/` for other units, or unrelated sibling-chat files.
4. **NEVER** revive, reference, or copy from the decommissioned Oct 2026 unit `early_modern_world`. The unit ID is strictly **`early_modern_empires`**.
5. **NEVER** add a new `_headers` rule for `/ks3-early-modern-empires` — `/ks3-*` already covers it below Cloudflare's 100-rule limit (`npm run audit:seo`).

---

## 3. Locked 6-Enquiry Year 8 Curriculum Spine & Zero-Overlap Boundaries

Before drafting, read:
- `.agents/KS3_MASTER_ROADMAP_2027.md`
- `.agents/skills/ks3-publishing-engine/SKILL.md`
- `.agents/skills/new-unit-master-engine/SKILL.md`
- `audits/deep_research/deep_research_ks3_curriculum_gaps_and_international_strategy.md` (§ Rank #5)
- Sibling checks for zero overlap: `data/first_british_empire.json` (L1), `data/medieval_world_connected.json`, `data/stuarts_civil_war.json`, and `data/spain_new_world.json`.

### The 6 Enquiries (Year 8, `ks3_standard: "v3"`)
| Lesson | Dates | Focus & Zero-Overlap Boundary | Suggested Primary Second-Order Skill (3-Way Lock) |
| :-: | :--- | :--- | :--- |
| **L1** | `1453–1566` | **The Ottoman Empire & Suleiman the Magnificent** — Constantinople 1453, Devshirme/Janissaries, Millet system, Hurrem Sultan, Mediterranean & European power. | **Causation** (why Ottoman power endured and expanded across three continents) |
| **L2** | `1526–1658` | **Mughal India: Babur, Akbar & Nur Jahan** — *Sulh-i-kul* toleration, Fatehpur Sikri, Nur Jahan's political rule, Shah Jahan & ~25% of world GDP. *Strictly BEFORE EIC military takeover in `first_british_empire` L1 (`1600–1757`).* | **Significance** (turning points in Mughal governance, culture, and global wealth) |
| **L3** | `1405–1750` | **Ming & Qing China: Forbidden City, Zheng He & the Silver Trade** — Zheng He treasure fleets vs maritime turn, Manchu Qing / Kangxi, global silver, porcelain & tea flows. | **Change & Continuity** (how far China shifted from outward voyages to land/silver empire) |
| **L4** | `1450–1687` | **Renaissance, Printing Press & Scientific Revolution** — printing press, debt to Islamic & classical scholarship (*bridging `medieval_world_connected` L1*), Galileo & Newton. | **Consequence** (how printing and shared scholarship transformed European knowledge) |
| **L5** | `1492–1550` | **Aztec & Inca Worlds and Spanish Conquest** — Tenochtitlán, Cusco, Malintzin, smallpox, Potosí silver & the Columbian Exchange. *100% original Year 8 prose — ZERO reuse of GCSE `spain_new_world` text.* | **Evidential Enquiry** (what Indigenous codices, Spanish letters, and objects reveal) |
| **L6** | `1450–1750` | **Synoptic Global Comparison** — *How did Early Modern empires rule diverse peoples — and why was Europe still not the centre of world wealth in 1700?* (Named historians / Traditional vs Modern View.) | **Historical Interpretations** (*plus Similarity & Difference lens inside synthesis*) |

*(Leg 1 verifies exact wording & balance so all 6 lessons span 5–6 distinct second-order skills with strict **3-Way Alignment Lock**: Headline Enquiry Question ↔ Right-Page Thinking Lab ↔ Extended Writing Task.)*

### Mandatory Evergreen KS3 v3 & Quality Standards
- `year_group: "Year 8"`, `ks3_standard: "v3"`, **1 focused extended writing task per lesson** (`tasks.length === 1`), **zero `PEEL` / `PEE`**, **zero `two_features`**, **zero GCSE exam tariffs/codes**, **Partner Talk / Oracy rehearsal cue** on every lesson (`oracy_prompt`).
- `100%` `concept_widget` coverage (6/6, 12-char `prose_hash` matching `verify_unit_freshness.cjs`).
- **Multi-Perspective & Dual-Naming:** `>= 50%` non-European, Indigenous, or female voices across Layer 3 Sources (`source.content === source.text`) and Key Individuals (`.kf-monogram` when no contemporary likeness exists).
- **Counsell Narrative Craft & Plain-English Synthesis Law:** 5 blocks × 2 `<p>` (`65–105w`, Block 5 flex `<= 120w`), `ProseFK <= 13.5`, `3+syl <= 13.0%`, past tense, zero `&`, zero unexplained metaphors/verbless slogans/clipped imperatives, cold-read every Stage 5 block aloud before TTS.
- **Visual Provenance & GIS Maps:** **100% Eyes-First (`read_file`) commercial-cleared visuals** (`commercial_use_permitted: true`, zero AI images, logged in `scripts/master_rights_database.json`, zero Layer 2 ↔ Layer 3 intra-lesson duplication). All maps built as zoomed Natural Earth Historical GIS `d3-geo` SVG + WebP (`public/images/early_modern_empires/maps/`), embedded in Layer 2 AND mirrored in `eraAtlases`, passing `npm run audit:maps`.

---

## 4. Exact 4-Leg Relay Specifications

### LEG 1 — Step 0 + Waves 1–2 Authoring + Red-Team Prose Gate (`$0.00` Paid TTS)
1. **Read** `.agents/early_modern_empires_relay_protocol.md`, `.agents/early_modern_empires_relay_state.md`, and the 4 docs in Section 3 (+ sibling overlap checks).
2. **Write** concise pedagogical research brief `.agents/deep_research_ks3_early_modern_empires_pedagogy.md` and mirror it to `G:\My Drive\Antigravity Projects\Deep Research\deep_research_ks3_early_modern_empires_pedagogy.md`.
3. **Author** full Wave 1–2 assets:
   - `data/early_modern_empires.json` (6 lessons, 30 narrative blocks, Cold-Open prologues, 6 `concept_widget`s, 30 Layer 3 Sources A–E with `content === text`, 6 × 20-Q Quizzes, Do Nows spaced-retrieval, Vocab + cloze, `tasks`, `oracy_prompt`, `teacher_notes`)
   - `public/data/ks3_scaffolding/early_modern_empires.json` (6 Core KS3 v2 Right-Page Thinking Labs spanning 5–6 distinct concepts, 3-Way Aligned!)
   - `public/data/stage_answers/early_modern_empires.json` (plain-English Spotlights, zero `()`)
   - `data/glossary/early_modern_empires.json` (24–30 terms with full phonetic pronunciations)
   - `data/teacher_guidance/early_modern_empires.json` (+ mirror `public/data/teacher_guidance/early_modern_empires.json`)
   - `public/data/timelines/early_modern_empires.json` (`18` milestones with `{term, definition}` `keyTerms`, synced maps)
   - `public/data/mindmaps/early_modern_empires.json` (`v9-5ring-twigs`, 100% clean labels)
   - `data/literary_companions/early_modern_empires.json` (6 stories, 3-Voice Literary Diet, 100% public domain / true micro-history, zero post-1956 copyright issues)
   - Eyes-First commercial-cleared images under `public/images/early_modern_empires/` + logged in `scripts/master_rights_database.json`
   - Historical GIS `d3-geo` SVG + WebP maps under `public/images/early_modern_empires/maps/`
   - Run `node scripts/sync_unit.cjs early_modern_empires --no-audio` (or safe JSON/data.js mirror sync) + `node scripts/build_database.cjs`.
4. **Run ALL Wave-2 CLI Gates (must be 0 failures):**
   - `node scripts/audit_readability.cjs early_modern_empires --strict --language-strict`
   - `node scripts/audit_narrative_craft.cjs early_modern_empires --strict`
   - `node scripts/audit_ks3_writing_engine.cjs early_modern_empires --strict-v3`
   - `node scripts/audit_narrative_question_answerability.cjs early_modern_empires --strict`
   - `node scripts/sync_spotlight_stage_answers.cjs early_modern_empires --audit`
   - `node scripts/lint_source_fidelity.cjs early_modern_empires`
   - `node scripts/audit_unit_hygiene.cjs early_modern_empires --strict`
   - `node scripts/cold_open_engine.cjs --audit --strict`
   - `node scripts/audit_donow_grounding.cjs`
   - `node scripts/verify_curriculum_facts.cjs early_modern_empires`
   - `node scripts/verify_images.cjs --unit=early_modern_empires`
   - `npm run audit:provenance`
   - `node scripts/audit_literary_companions.cjs early_modern_empires`
   - `npm run audit:maps`
   - `npm run audit:quiz-psychometrics`
   - `npm run audit:quiz-semantics`
   - `node scripts/verify_living_timelines.cjs early_modern_empires`
5. **MANDATORY Adversarial Double-Check #1:** Call `invoke_subagent` (`TypeName: "research"`, `Role: "Adversarial Prose & Pedagogy Reviewer"`, `Model: "Orchestrator (Neon)"`) to cold-read all 30 narrative blocks + 6 Stage 5 syntheses + 30 sources + 6 Thinking Labs + 30 Spotlights + 6 Literary Companion stories + quiz items, specifically hunting for factual errors, anachronisms, metaphors/clichés, `first_british_empire`/`spain_new_world` overlap, split-brain Lab↔Task drift, answerability gaps, Do Now leaks, copyright risks, or image/caption mismatches. Fix EVERY valid finding, re-run affected Wave-2 audits until `0` failures.
6. **Wave-2 Open-Drawer Browser QA:** Start local dev server (or preview) and open 3+ lessons (e.g., L1, L2, L5, L6) in Headless Chromium / Playwright clicking open `Answers`, `Hints`, `View Source` + `Reveal Answer`, `Sentence Starters & Word Bank`, Thinking Lab drawer, in-lesson maps, and Top-Bar Atlas. Inspect screenshots via `read_file`. Fix any issue found.
7. **Checkpoint & Handoff:** Compute & record `narrative_blocks` SHA-1 lock hash + every defect caught/fixed + commit hash in `.agents/early_modern_empires_relay_state.md`. Make a **scoped local git commit** (explicit file paths only!). Immediately spawn **Leg 2** using Section 5 and verify `RUN_STATE_RUNNING`.

### LEG 2 — Wave 3 (Studio TTS, Canonical Print Suite, PNG Double-Check & R2 Sync)
1. **Verify** Leg 1 prose SHA-1 lock (`0` unlogged drift).
2. **Synthesise Gemini Studio TTS (`0` Edge fallbacks):**
   - Register `early_modern_empires` in `scripts/studio_voice_registry.mjs` (`UNIT_VOICE_ASSIGNMENTS`) first if not yet registered.
   - `node scripts/sync_unit_studio_media.mjs early_modern_empires` (all 30 narrative blocks, 6 Cold-Open prologues, 30 sources + timings/hashes).
   - Literary Companion Studio audio (`r0.mp3..r5.mp3` + `timings.json` + `audio_hashes.json`).
   - Run `node scripts/sync_literary_companion.cjs early_modern_empires`.
3. **Compile Full Canonical Print Suite:**
   - Core KS3 v2 `16p` or `20p` Pupil Workbook: `scripts/render_early_modern_empires_workbook.cjs` using `scripts/components/render_core_ks3_workbook.cjs` (`data-core-ks3-engine="v2"`, `6×2p` lesson slices, blank `d3-geo` outline mono maps, evergreen print audio labels, Unexpected Museum Finale, v3 Editorial Back Cover) + `data/workbook_markscheme_keys/early_modern_empires.json` + Page-Matched Mark Scheme.
   - Register in `scripts/components/master_textbook_registry.cjs` and `scripts/retrieval_companion_manifest.json`.
   - Run `node scripts/sync_unit.cjs early_modern_empires` (no redundant TTS), **then** `node scripts/compile_master_textbook.cjs early_modern_empires` (**AFTER** `sync_unit.cjs`!).
   - Build `8p` Gen-2 Retrieval Companion + Answer Key PDFs, Literary Companion Booklet PDF (`render_literary_companion_booklets.cjs early_modern_empires`), and Source Bibliography PDF (`generate_rights_register_pdf.cjs`).
4. **Run Print CLI Gates:**
   - `node scripts/check_overflows.cjs --unit=early_modern_empires --strict`
   - `node scripts/audit_ks3_workbook_pedagogy.cjs early_modern_empires`
   - `node scripts/audit_ks3_scaffolding.cjs`
   - `npm run audit:textbook-pure`
   - `pdf-parse` page-count check on every generated PDF.
5. **Render & Inspect PNGs via `read_file`:** Workbook cover, sample Verso, ALL 6 bespoke Rectos, Centrefold, Museum Finale, Back Cover + Textbook cover, sample spreads, Back Cover + Retrieval Companion & Literary Companion covers.
6. **MANDATORY Adversarial Double-Check #2:** Call `invoke_subagent` (`TypeName: "research"`, `Role: "Adversarial Print & Visual QA Reviewer"`, `Model: "Orchestrator (Neon)"`) to audit workbook↔mark-scheme parity, blank `d3-geo` outline maps (`0` labels/dots), zero fact-leaks, evergreen audio labels (`0` narrator gender/seconds), table widths & writing line counts, pure-narrative textbook compliance, and cover legibility (`>= 7.5pt`). Fix EVERY valid defect, re-render & re-verify affected PNGs.
7. **Sync R2:** Run `npm run sync:audio:r2` and `npm run sync:pdfs:r2` (`0` failed uploads).
8. **Checkpoint & Handoff:** Update `.agents/early_modern_empires_relay_state.md` (audio/PDF counts + defect log + commit hash), make a **scoped local git commit**, and immediately spawn **Leg 3** using Section 5 (verifying `RUN_STATE_RUNNING`).

### LEG 3 — Waves 4–5 (Core + Deep Wiring `DW:8/8`, Flagship Media `FM: Cin✅ Tour+Tr✅ Mus✅`, Red-Team Check & R2 Sync)
1. **Wire All 12 Core + 8 KS3 Deep-Wiring Registries:**
   - Core: `src/data/unit_titles.js`, `src/data/seo_routes.js` (`/ks3-early-modern-empires`), `src/data/unit_resources_catalog.js` (incl. `eraAtlases`, `literaryAnthology`, `sourceBibliography`), `src/unit_synopses.js`, `src/scheme_of_work_data.js`, `src/verified_pdf_manifest.js`, `scripts/studio_voice_registry.mjs`, `scripts/retrieval_companion_manifest.json`, `scripts/components/master_textbook_registry.cjs`, `scripts/master_rights_database.json` (+ PDF), R2 manifests.
   - Deep (`DW:8/8`): `src/people_v2_data.js` (`>= 50%` non-European/Indigenous/female), `src/data/iconic_lesson_visuals.js`, `src/engine/workbook_page_map.json`, `scripts/generate_rights_register_pdf.cjs`, `public/data/catch_the_ai_cases.json` + `src/data/catch_the_ai_lesson_map.js` (3 closed-dossier cases, `0` warnings), `scripts/build_cross_archive_index.mjs` (rebuild index), `src/engine/arena_corners/early_modern_empires.js` + `arena_corners_registry.js`, `src/engine/arena_standoff_registry.js`.
   - Also wire `src/guided_reading.js` + `scripts/audit_literary_companions.cjs` + `scripts/sync_literary_companion.cjs` + `scripts/render_literary_companion_booklets.cjs` (if not already wired in Leg 1/2).
2. **Build ALL 3 Flagship Multimedia Pillars (`FM:`):**
   - **Guided Source Tours & Scored Unit Trailer:** `public/data/source_tours/early_modern_empires.json` — 12–18 tours balanced 50/50 British M/F Studio historians + `unitCoverTour` (10–12 beats, pure-instrumental Lyria 3.5 score, Historical GIS trailer maps passing `npm run audit:trailers` & `npm run audit:maps`).
   - **6 × 10-beat Cinema Quick Stories:** `public/data/quick_story_cinema/early_modern_empires.json` — BBC Radio 4 cadence, `0` portraits, Studio TTS + timings + HTML sheets, all images Eyes-First commercial-cleared.
   - **Unexpected Museum V2:** `src/data/museum_v2/units/early_modern_empires.js` + `src/data/unit_relics.js` — 6 Eyes-First commercial-cleared exhibits + 6 Gemini Studio Audio Close-Looks (`npm run audit:museum-v2`, `npm run audit:museum-hypotheses`, `npm run audit:museum-links`).
3. **Sync & Verify Completeness:**
   - Run `npm run sync:audio:r2` & `npm run sync:pdfs:r2` (`0` failed).
   - Run `node scripts/build_database.cjs`.
   - Run `node scripts/audit_new_unit_completeness.cjs early_modern_empires --diff-against=stuarts_civil_war` → MUST show `T1:0 T2:0`, `DW:8/8✅`, `FM: Trio— Cin✅ Tour+Tr✅ Mus✅`.
4. **MANDATORY Adversarial Double-Check #3:** Call `invoke_subagent` (`TypeName: "research"`, `Role: "Adversarial Wiring & Media Reviewer"`, `Model: "Orchestrator (Neon)"`) to verify every registry entry, canonical slug, Museum deep-link, Catch the AI grounding, Trailer beats/GIS maps, Cinema beats (0 portraits, commercial clearance), and audio hashes. Fix EVERY valid finding and re-verify.
5. **Checkpoint & Handoff:** Update `.agents/early_modern_empires_relay_state.md` (media counts + defect log + commit hash), make a **scoped local git commit**, and immediately spawn **Leg 4** using Section 5 (verifying `RUN_STATE_RUNNING`).

### LEG 4 — Dedicated Independent Deep QA, Live R2, Multi-Surface Chromium, Tracker Sync & Final Release
Assume Legs 1–3 missed defects! Run fresh independent verification:
1. **Run ALL Automated Unit & Global Gates:**
   - `node scripts/audit_new_unit_completeness.cjs early_modern_empires --diff-against=stuarts_civil_war`
   - `npm run audit:ks3:v3` & `npm run audit:ks3:pedagogy` & `node scripts/audit_ks3_scaffolding.cjs`
   - `node scripts/audit_narrative_craft.cjs early_modern_empires --strict`
   - `node scripts/audit_readability.cjs early_modern_empires --strict --language-strict`
   - `node scripts/audit_narrative_question_answerability.cjs early_modern_empires --strict`
   - `node scripts/sync_spotlight_stage_answers.cjs early_modern_empires --audit`
   - `node scripts/lint_source_fidelity.cjs early_modern_empires`
   - `node scripts/audit_catch_the_ai.cjs`
   - `node scripts/verify_living_timelines.cjs early_modern_empires`
   - `node scripts/audit_literary_companions.cjs early_modern_empires`
   - `npm run audit:quiz-psychometrics` & `npm run audit:quiz-semantics`
   - `npm run audit:museum-hypotheses` & `npm run audit:museum-v2` & `npm run audit:museum-links`
   - `npm run audit:textbook-pure` & `npm run audit:maps` & `npm run audit:trailers`
   - `node scripts/check_overflows.cjs --unit=early_modern_empires --strict`
   - `node scripts/verify_images.cjs --unit=early_modern_empires` & `npm run audit:provenance`
   - `node scripts/verify_unit_freshness.cjs early_modern_empires`
2. **Verify 100% Live R2 HTTP 200** on EVERY `early_modern_empires` MP3 and PDF URL (use GET fallback whenever HEAD omits Content-Length). Zero 404s, zero 0-byte files!
3. **Multi-Surface Headless Chromium Visual QA** (`1440px` desktop + `390px` mobile `0px` horizontal overflow + 1 KS2 neighbour + Unexpected Museum regression):
   - Unit Hub, Lesson 1/2/5/6 (drawers opened, Thinking Labs, in-lesson maps, Top-Bar Atlas), Unit Trailer, Guided Source Tour, Cinema Quick Story, Museum V2 Close-Look, Living Timeline, 5-Ring Mind Map, Glossary, Literary Companion, Resources Drawer.
   - Inspect EVERY screenshot via `read_file`. Fix every defect found (re-syncing R2 if audio/PDFs change).
4. **Final Adversarial Pass #4:** Call `invoke_subagent` (`TypeName: "research"`, `Role: "Final Release Auditor"`, `Model: "Orchestrator (Neon)"`) to verify the live fix delta, zero leftover `early_modern_world` leaks, zero `cme_new`/KDP contamination, and tracker accuracy.
5. **Sync All Trackers:**
   - `.agents/KS3_MASTER_ROADMAP_2027.md` — mark **both** Unit 5 (`medieval_lives_and_wars`) and Unit 6 (`early_modern_empires`) as `✅ COMPLETE` (`22/23` KS3 units!).
   - `WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md` — add `early_modern_empires` (and verify `medieval_lives_and_wars`).
   - `.agents/task.md` — update KS3 expansion row (`22/23`, only Unit 7 `russia_china_revolutions` left).
6. **Final Release Gate & Git:**
   - Run `npm run audit:pre-push` (if anything changes, fix ONLY `early_modern_empires` defects — never touch sibling-chat unstaged files!).
   - Commit scoped `early_modern_empires` + tracker files cleanly.
   - Push to `origin/main` **ONLY IF** `npm run audit:pre-push` is `100%` PASS. If `audit:pre-push` fails strictly because of unrelated unstaged sibling-chat edits, do NOT touch them — leave clean local commits and record the exact hold reason in the Morning Wake-Up Report.
7. **Write Morning Wake-Up Report** at the top of `.agents/early_modern_empires_relay_state.md` with:
   - Status (`COMPLETE & PUSHED` or `COMPLETE LOCALLY — HOLD REASON`)
   - Deliverable inventory & exact live R2 HTTP 200 counts
   - Complete table of defects caught & fixed across Double-Check Passes #1–#4
   - Git commit hashes & clickable `file://` links
   - Single recommended next step (Stage 2 Unit 7: `russia_china_revolutions`).

---

## 5. Exact PowerShell 5.1 UTF-8 Handoff Snippet (Legs 1→2→3→4)

Each leg reads `relay_model` from `.agents/early_modern_empires_relay_state.md` and spawns the next leg cleanly:

```powershell
$ErrorActionPreference = 'Stop'
$stateText = Get-Content 'c:\Projects\historystep\.agents\early_modern_empires_relay_state.md' -Raw
$relayModel = if ($stateText -match 'relay_model:\s*`([^`]+)`') { $Matches[1] } else { 'gemini-4-neon-high' }

$nextLegNum = 2 # Change to 3 or 4
$nextTitle  = "KS3 Unit 6 Relay — Leg $nextLegNum/4: Early Modern Empires (...)"
$nextPrompt = @"
Working in c:\Projects\historystep, execute LEG $nextLegNum of the pre-authorised 4-leg autonomous overnight relay for Stage 2 Unit 6 (early_modern_empires).

FIRST: Read .agents/early_modern_empires_relay_protocol.md and .agents/early_modern_empires_relay_state.md completely.
Follow EVERY workspace containment guardrail (NEVER touch cme_new, KDP, unrelated viva_manifests, or run git add -A / git add .).
Complete ALL tasks and the Mandatory Adversarial Double-Check #$nextLegNum (invoke_subagent Model "Orchestrator (Neon)"), fix every finding, commit scoped files locally, update .agents/early_modern_empires_relay_state.md, and spawn the next leg automatically (or write the Morning Wake-Up Report if Leg 4).
"@

$headers = @{
  'Content-Type' = 'application/json; charset=utf-8'
  'Connect-Protocol-Version' = '1'
  'x-antigravity-csrf-token' = $env:ANTIGRAVITY_CSRF_TOKEN
}
$bodyObj = @{
  projectId = $env:ANTIGRAVITY_PROJECT_ID
  title = $nextTitle
  model = $relayModel
  tags = @('ks3', 'stage-2', 'early_modern_empires', 'overnight-relay', "leg-$nextLegNum")
  prompt = @(@{ text = $nextPrompt })
}
$bytes = [System.Text.Encoding]::UTF8.GetBytes(($bodyObj | ConvertTo-Json -Depth 5))
$res = Invoke-RestMethod -Method Post -Uri "http://$($env:ANTIGRAVITY_LS_ADDRESS)/product.v1.ConversationService/CreateConversation" -Headers $headers -Body $bytes
$newId = $res.conversation.id
$getBytes = [System.Text.Encoding]::UTF8.GetBytes((@{ conversationId = $newId } | ConvertTo-Json))
$verify = Invoke-RestMethod -Method Post -Uri "http://$($env:ANTIGRAVITY_LS_ADDRESS)/product.v1.ConversationService/GetConversation" -Headers $headers -Body $getBytes
Write-Output "SPAWNED_LEG=$nextLegNum ID=$newId MODEL=$relayModel RUN_STATE=$($verify.state.runState)"
```
