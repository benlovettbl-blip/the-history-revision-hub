---
name: Exam Specification Word-Lock Engine
description: Mandatory Key-Topic-level verbatim specification alignment pipeline and automated coverage gates for authoring or updating any exam-board unit (Pearson Edexcel GCSE 1HI0, AQA 8145, OCR, Eduqas, Cambridge iGCSE, or A-Level) across student narrative blocks, Studio TTS audio, Spec Checklists, and 5-Ring Mind Maps.
---

# Exam Specification Word-Lock Engine (`exam-specification-word-lock-engine`)

## Why This Skill Exists (Root-Cause Lesson)
Exam-board question writers lift 4-mark, 8-mark, 12-mark, and 16-mark question stems **verbatim** from the printed specification bullets. If a curriculum author or subagent teaches a concept using a natural synonym instead of the specification's exact wording, pupils freeze in the exam hall when they do not recognise the printed trigger phrase:
- Writing *"vagrancy"* when Edexcel prints **`"vagabondage"`** (`eee` KT 3.2).
- Writing *"BDM / League of German Girls"* when Edexcel prints **`"League of German Maidens"`** (`weimar_nazi_germany` KT 4.2).
- Writing *"SdA"* when Edexcel prints **`"Beauty of Labour"`** (`weimar_nazi_germany` KT 4.3).
- Writing *"Nation of Islam"* when Edexcel prints **`"Black Muslims"`** (`usa` KT 2.3).
- Using **`"reprisals"`** in Key Topic 2 (Samu 1966) while omitting **`"Israeli reprisals"`** in Key Topic 3 (Lebanon 1978–82), or leaving exact specification wording inside `teacher_notes` / `quiz` instead of student-facing `lesson.narrative_blocks`.

---

## Mandatory 6-Step Workflow for New or Updated Specification Units

### Step 0: Specification JSON & Registry Pre-Flight (Before Writing a Single Lesson)
1. Ensure the complete official specification breakdown (Key Topics -> Sub-Topics -> Verbatim Bullet Clauses) exists in `public/data/specifications/<spec_file>.json`.
   - Note: All **17 Pearson Edexcel GCSE (1HI0) options** are already extracted in `public/data/specifications/` and indexed in `public/data/specifications/specifications_manifest.json` (`Crime & Punishment`, `Warfare`, `Migrants`, `Anglo-Saxon & Norman England`, `Richard & John`, `Henry VIII`, `Spain & the New World`, `British America`, `American West`, `Russia & the Soviet Union`, `Mao's China`, plus the 6 live courses).
   - For **AQA (`8145`), OCR (`J410`/`J411`), Eduqas, iGCSE, or A-Level**, create `public/data/specifications/<board>_<code_slug>.json` following the identical `{ id, code, paper, sections: [{ keyTopicNumber, title, topics: [{ number, title, points: [...] }] }] }` schema first.
   - **Official Board Verification Rule:** Always verify option codes, syllabus years, and current paper tariffs against the official board PDF *before* creating a config or registering in `spec_unit_registry.json` (lessons from `4HI1/02 Option A3` vs `A4` propagating across 41 files and post-2024 Cambridge `0470` Paper 4 changing to `15m + 25m`).
2. Register the `unit_id` in `data/specifications/spec_unit_registry.json`.
   - **Automatic Orphan Trap:** `scripts/audit_gcse_spec_word_lock.cjs` scans `data/*.json` and immediately fails if any GCSE / KS4 / iGCSE / A-Level unit exists without an entry in `spec_unit_registry.json`.

### Step 1: Build a Key-Topic-to-Block Verbatim Clause Matrix
Before drafting prose or spawning authoring subagents, assign every specification bullet clause in Key Topic $K$ to a specific Lesson and `narrative_blocks[0..4]` stage **inside Key Topic $K$**:
- **Strict Key-Topic Locality Rule:** A specification phrase appearing in Key Topic 1 or 2 **NEVER** satisfies a specification bullet in Key Topic 3 or 4. Pupils revising or answering a Period Study / Modern Depth question on a specific episode must encounter the exact specification terminology inside that episode's narrative block.
- **Dual-Label Historical Aliases:** Whenever historians or textbooks commonly use an acronym or modern name alongside an older or formal specification name, include **both** naturally on first mention inside the block (e.g., *"the Nation of Islam (known in the specification as the **Black Muslims**)"* or *"the **League of German Maidens** (BDM)"*, *"poverty and **vagabondage**"*).

### Step 2: Author Student-Facing `narrative_blocks` Within Age-Calibrated Budgets
- Keep GCSE prose within `110–140` words per block (strict cap `150w`), structured into exactly 2 paragraphs (`[X.1]`, `[X.2]`, ~55–70w each).
- Every required verbatim specification noun, group, law, treaty, event, or concept **must appear in `lesson.narrative_blocks[i].text` or `heading`** — never buried solely in `teacher_notes`, `sources`, or `quiz`.
- Co-adapt `workbook_stages[i]` and `causal_domino_spine.stages[i]` in 1-to-1 correspondence (`node scripts/sync_stage_questions.cjs <unit_id>` + `node scripts/audit_narrative_question_answerability.cjs <unit_id> --strict`).

### Step 3: Run Strict Specification Word-Lock Gate BEFORE Studio TTS Synthesis
Always run the automated Key-Topic word-lock audit **before** calling `sync_unit_studio_media.mjs` so Studio TTS audio is voiced once cleanly with zero wasted re-takes:
```powershell
node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --strict
```
- Must report **`0 Narrative KT gaps`**.
- Note: `npm run sync:unit <unit_id>` (`scripts/sync_unit.cjs` Step 1c -> `scripts/lint_gcse_dok.cjs`) also runs this gate automatically and aborts unit sync if any Key-Topic specification word gap is introduced!
- Once `0` gaps pass, run `node scripts/sync_unit_studio_media.mjs <unit_id>` (per-block SHA-256 hashing in `audio_hashes.json` ensures only new/changed blocks synthesize `.mp3` and `timings.json`).

### Step 4: Co-Derive Spec Checklist & 5-Ring Mind-Map Single Source of Truth
Generate both `data/spec_trees/<unit_id>.json` (+ `public/data/spec_trees/<unit_id>.json`) and `data/mindmaps/<unit_id>.json` (+ `public/data/mindmaps/<unit_id>.json`) using the **Universal 5-Ring Grade Ladder**:
- **Tier 0 (Centre):** Course Title & Dates
- **Tier 1 (Ring 1):** Official Key Topics (`3–5` colour-coded trunks)
- **Tier 2 (Ring 2):** Official Specification Sub-Topics / Canonical Lessons (`3–6` per Key Topic)
- **Tier 3 (Ring 3 — 🎯 Foundation: Grades 4–5):** Verbatim Specification Clauses + all 5 Lesson Narrative Block events (`1–4` word scannable pills)
- **Tier 4 (Ring 4 — 🔥 Secure: Grades 6–7):** Cause / Action / Consequence triggers (`2–3` per event)
- **Tier 5 (Ring 5 — 🏆 Mastery: Grades 8–9):** Gold-badged named individuals, factions, laws/treaties, and precision stats + `lessonIndex` / `stageIndex` deep-link to the exact narrative block & Studio Audio
- Verify Mind-Map + Narrative parity together:
```powershell
node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --strict --include-mindmap
```

### Step 5: All-Surface Single-Source-of-Truth Propagation (`--all-surfaces`)
`data/<unit_id>.json` + `public/data/specifications/<spec_file>.json` together form the **Single Source of Truth**. Whenever specification terminology is authored or updated, propagate it deliberately across all 6 student-facing surfaces using these exact pedagogical rules:
1. **`lesson.narrative_blocks[0..4]` (+ Studio TTS Audio):** 100% of Key-Topic specification phrases must appear verbatim in student prose (`0` gaps on `audit_gcse_spec_word_lock.cjs --strict`).
2. **`lesson.visual_story_sheet` (The 1-Page Interactive Infographic + Studio Voice-Over):**
   - **Mandatory Co-Lock:** Every examined GCSE lesson's 6-card Interactive Infographic (`cards`, `bridges`, `takeaway`, `vocab`) MUST also pass **`0` Key-Topic specification word gaps** in `audit_gcse_spec_word_lock.cjs --strict`.
   - **Delta Voice-Over & `0px` Overflow:** `sync_unit_studio_media.mjs` compiles `public/units/<unit_id>/visual_sheets/*.html` + `public/data/infographics_manifest.json` and uses per-card SHA-256 hashes in `public/audio/visual_sheets/<unit_id>/audio_hashes.json` so **only** the edited infographic cards (`c1..c6` / `takeaway`) re-synthesize their `.mp3` voice-over. Always verify `0px` vertical/card overflow inside the `1123 × 794` `.mat-container`!
3. **`lesson.workbook_stages[0..4]` & `causal_domino_spine.stages[0..4]` (The 5 Narrative Stage Questions):**
   - **Use specification wording in the Stage Question stem (`question` / `questionHeading`) whenever asking *why/how* a specification event, policy, or group mattered** (e.g., *"Why did poverty and vagabondage rise sharply in Elizabethan England?"*, *"How did the League of German Maidens prepare girls for motherhood?"*, *"Why did Israeli reprisals in Lebanon fail to destroy the PLO?"*).
   - **Two Non-Negotiable Constraints (`AGENTS.md` §4.2):** Keep stems `<= 82 chars` (single-line Printed Workbook cap) and **never give away the causal answer inside the stem**. If the question asks *what* a policy/group was, place the exact specification phrase in `title`, `spec_focus`, `model_sentence`, and `causal_domino_spine` reveal summary instead.
3. **`lesson.exam_practice`, `unit.mock_exams`, `mock_exam_bank_*.js` & `blurt_past_papers_curriculum.js`:**
   - Ensure 4m/8m/12m/16m question stems, **"You may use:"** stimulus bullets, and Grade 9 WAGOLLs use the exact specification phrase (`• vagabondage`, `• the League of German Maidens`, `• Beauty of Labour`, `• the Black Muslims`, `• Israeli reprisals`) rather than informal classroom synonyms (*BDM*, *SdA*, *vagrancy*, *Nation of Islam*).
   - **Mandatory Read-Taught-Prose-First & Named-Entity Gate (Mock Model Answers & WAGOLLs):**
     1. Before drafting any mock paper model answer, WAGOLL, or mark scheme, read `units/<unit_id>/data.js` (`narrative_blocks`, `quiz`, `workbook_stages`) and `public/data/specifications/<spec>.json` for the exact taught content on that question stem (plus the paper's Sources/Interpretations Booklet on Paper 1/3).
     2. **Zero Untaught External Padding:** Never pad a narrow or tricky stem (e.g., *US aid to Israel, 1949–54*) with untaught external treaties, laws, or events (e.g., importing the 1950 Tripartite Declaration into Edexcel CME). Instead, split the taught evidence across two distinct analytical angles (e.g., *economic survival during mass immigration* vs *funding permanent frontier settlements and border consolidation*), or flag the user if `data.js` genuinely lacks enough taught detail for that stem.
     3. **Pre-Compile Named-Entity Check:** Especially when batching multiple mock papers, verify that every major treaty, law, organisation, and event named in each model answer exists in `units/<unit_id>/data.js`, the spec JSON, or that paper's Sources Booklet before compiling the PDF.
   - **Authentic Exam-Board Stem Craft & Stimulus-to-Stem Causal Alignment Law:**
     - **Rule A — Motive-vs-Mechanism Stimulus Test (Non-Negotiable):** Before locking any `Explain why` stem, check that EVERY `You may use:` stimulus bullet is a **direct causal factor/mechanism answering the exact verb of the stem**. Never write a motive/aim stem (*"placed such high importance on controlling..."* / *"wanted to..."*) paired with method stimulus bullets (*"The Hitler Youth"*, *"Changes to the school curriculum"*) — reframe the stem to the neutral causal outcome (*"Explain why the Nazi regime was able to control the youth in the years 1933–39."*).
     - **Rule B — Zero Loaded Intensifiers, Editorial Adjectives or Double-Noun Bloat:** Official Edexcel (`1HI0`), AQA (`8145`), and OCR stems stay strictly clinical and neutral. Ban intensifying/editorial adjectives and teacher-speak qualifiers in `Explain why` stems (`placed such high importance on`, `such high/great/strong`, `so dramatically/strongly/bitterly`, `catastrophically`, `enormously`, `hugely`, and avoid unnecessary value words like `significant`, `rapidly`, `was effective`), AND ban clunky double-noun bloat (`"events and nature of"`, `"causes and nature of"`, `"nature and events of"`). Always anchor Q3(a)–(d) stems directly to what the printed Interpretations actually clash over (e.g., *"the significance of ‘Kristallnacht’ in the persecution of Jewish people"*). Use canonical neutral verbs: `was able to [X]`, `changed`, `increased`, `grew`, `recovered`, `failed`, `there were challenges / opposition`.
     - **Rule C — Automated Pre-Compile Check:** Run `node scripts/audit_exam_question_spec_lock.cjs <unit_id> --strict --stem-strict` before compiling workbooks or mocks.
4. **`lesson.do_now` (Spaced Retrieval Starter — Next Lesson Only!):**
   - **STRICT SPACED-RETRIEVAL RULE (`AGENTS.md` §5.1):** Never add Lesson $N$'s new specification words into Lesson $N$'s own `do_now`! Instead, verify that **Lesson $N+1$'s `do_now`** (and later synoptic Do Nows retrieving Lesson $N$) pairs any common acronym/alias with the official specification phrase (e.g., `"the League of German Maidens (BDM)"`, `"the Black Muslims (Nation of Islam)"`, `"vagabondage"`).
5. **`data/spec_trees/<unit_id>.json` & `data/mindmaps/<unit_id>.json`:**
   - Lock every specification phrase into both the Spec Checklist and Ring 3 (`🎯 Grades 4–5`) of the 5-Ring Mind Map, cross-referenced to `lessonIndex` + `stageIndex`.
   - Audit all surfaces in one command: `node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --all-surfaces`.
6. **`lesson.vocab`, `lesson.flashcards`, `lesson.vocab_cloze_text` & `lesson.sources`:**
   - Ensure both inward specification terms AND outward period boundaries (`1558–88`, `1918–Aug 1939`, `1941–91`, `1945–95`, `1954–75`, `c1250–present`) hold across flashcards, cloze slots (`verify_vocab_parity.cjs`), and Layer 3 primary sources (`Sources A–E`).
7. **Games, Arenas, Timelines & Blurt (`arcade_data_adapter.js`, Showcase RPGs, `arena_corners`, `arena_standoffs`, `cme_living_timeline.js`, `blurt_topics_curriculum.js`):**
   - Exclude non-examined context lessons (e.g. `cme_new` `lesson_0` `1915–39`) from full-unit GCSE Arcade/Quiz sprints by default, align custom RPG episodes/timelines/standoffs, and include exact specification keywords in `blurt_topics_curriculum.js` scoring rubrics.
8. **Detached Print Suites Not Auto-Built by `sync_unit.cjs`:**
   - Remember that while `npm run sync:unit <unit_id>` auto-compiles `compile_master_textbook.cjs` and unit Pupil Workbooks, you MUST also check/recompile:
     - **GCSE Retrieval Companions ("Quiz Packs")** + `node scripts/audit_all_retrieval_companions.cjs` (`pdf-parse` page gate) whenever `lesson.quiz` changes.
     - **28-Page Unified Master Textbooks** (`npm run build:textbook:gcse:all` / `scripts/*_unified_textbook_data.cjs`) whenever GCSE narrative/milestones change.
     - **Workbook Master Data scripts** (`scripts/*_workbook_master_data.cjs`) whenever GCSE `workbook_stages` / `exam_practice` change so workbook scripts never diverge from `data/<unit>.json`.
     - **Secondary Walk-In Teacher Guides** (`node scripts/render_secondary_teacher_guides.cjs`) whenever `teacher_notes` / `enquiry` change.
9. **Exact-Day Calendar-Trivia Quiz Ban:**
   - In `lesson.quiz` and `Prove-It Green` micro-quizzes, test **historical mechanisms, causation, consequences, and year/period turning points** — never exact calendar-day trivia (*"On what exact date in July..."*).

### Step 6: Copyright & Non-Endorsement Attribution
Display clear qualification alignment (`"Aligned to Pearson Edexcel GCSE (9–1) History (1HI0) — Independent educational resource, not endorsed by Pearson"`) while reorganising Atomic Specification Anchors into pedagogical checklists and radial rings.

### Step 7: Real Past-Paper Stimulus Stress Test & Surgical Remediation Protocol
*(Proven on the 7-unit Edexcel Paper 2 remediation — `ec32a9407` / `cfb00fe23`, Dec 2026 — mandatory for every exam-board audit across Paper 1, Paper 3, AQA 8145, OCR J198, CIE 0470, and Edexcel 4HI1.)*

1. **Spec Word-Lock != Past-Paper Proof (Read-Only Phase 1 Audit First):**
   - Passing `audit_gcse_spec_word_lock.cjs --strict` (`0` gaps) checks bold specification keywords only — it does **not** guarantee students can answer real exam-hall stimulus bullets or newly adjusted paper formats.
   - Always run a **strictly READ-ONLY** Phase 1 audit against **real 2018–2025+ past-paper question stems and stimulus bullets** (including recent format changes such as Edexcel's June 2025 split Q1a/Q1b Consequences), classifying every item as:
     - **RED (Missing Stimulus / Unanswerable):** A real past-paper prompt, stimulus bullet, or factual detail is absent from `lesson.narrative_blocks` (e.g., Paper 2 examples: `Treaty of Toledo`, `King Farouk`, `church courts`, `Lusignan family`, `Holy Days`, `Treaty of Joinville`, `vestments`).
     - **AMBER (Thin / Crowded):** A standalone 8m, 12m, or 16m past-paper topic is compressed into `< 95w` or crammed alongside 2+ other major exam topics in one lesson.
     - **GREEN (Exam-Ready):** Sufficient chronological, named-entity, and causal detail in student prose for full Level 3 / Level 4 marks.
   - **Automated Hygiene Flag:** Run `node scripts/audit_unit_hygiene.cjs <unit_id>` to screen for cross-lesson duplication (`>= 35%` trigram overlap), repeated generic date-span headings, thin stubs, and option-code drift; treat any block `< 95w` as an AMBER risk flag and explicitly scan for **cross-block duplicate-stem / copy-paste glitches** (e.g., *"Warriors won it by riding sulky ploughs"*), writing the findings to `audits/<board>_past_paper_depth_audit.md`. Per `AGENTS.md` §2.1, pause before remediating **only** if the user explicitly requested a read-only audit or if remediation requires `> 15` new paid Studio TTS clips; when asked to audit and fix (with `<= 15` delta TTS clips), remediate, sync, verify, and ship end-to-end automatically.

2. **Exam-Success Priority & R2-Aware Delta TTS (`AGENTS.md` §4.3):**
   - Never rewrite finished Studio-voiced `narrative_blocks` solely to chase cosmetic FK / 3+syl metrics. However, **exam success and lesson quality ALWAYS override preserving old Studio audio** whenever a real past-paper stimulus gap, under-weight high-tariff block, or factual/copy-paste glitch is found.
   - Preserve canonical lesson structure wherever gaps fit naturally inside existing blocks (avoid gratuitous lesson splits that break print workbooks, textbooks, and cross-unit links).
   - Before synthesizing, pre-check with `--lessons-only --skip-tts` so only edited blocks delta-synthesize via per-block SHA-256 hashing (`audio_hashes.json`), and confirm `scripts/extract_audio_timings.mjs` merges onto existing `timings.json` (preserving R2 timings) and `scripts/sync_unit_studio_media.mjs` checks `data/r2_audio_sync_manifest.json`.

3. **Mandatory 5-Gate Pre-TTS Order (Run ALL 5 Before Paying for Studio TTS):**
   - Execute in strict order after editing `data/<unit_id>.json` and before calling `sync_unit_studio_media.mjs`:
     1. `node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --strict` (`0` narrative KT gaps)
     2. `node scripts/audit_exam_question_spec_lock.cjs <unit_id> --strict` (`0` off-spec stems)
     3. `node scripts/audit_model_calibration.cjs <unit_id> --strict` (strictly match `examiner_memory_bank.json`; **zero `(...)` parentheses** inside `>= 8m` essay models)
     4. `node scripts/audit_donow_grounding.cjs` (every next-lesson Do Now retrieval token must survive any prose edit)
     5. `node scripts/audit_readability.cjs <unit_id> --strict` (`0` readability/jargon violations)
   - **Real Past-Paper Phrasing Rule:** Keep `q.question` spec-locked so `audit_exam_question_spec_lock.cjs` passes cleanly, and quote any verbatim real past-paper phrases that fall outside the bold spec JSON inside `q.prompt` and `q.examiner_tip`.

4. **6-Surface Post-Edit Freshness Closeout (`verify_unit_freshness.cjs <unit_id>`):**
   - Do not close a remediation wave until `node scripts/verify_unit_freshness.cjs <unit_id>` reports **`100% FRESH`** across all 6 downstream mirrors:
     1. **Layer 2 `concept_widget` co-adaptation:** Update node wording and re-stamp the 12-char SHA-1 `prose_hash` whenever `narrative_blocks[i]` changes.
     2. **Spotlight Stage Answers:** Update `public/data/stage_answers/<unit_id>.json` (concise bullets `<= 20w`, zero `()`).
     3. **5-Ring Mind Maps:** Add newly remediated exam entities/pills and pass `audit_gcse_spec_word_lock.cjs <unit_id> --strict --include-mindmap`.
     4. **Data Mirrors & Master DB:** Sync `public/data/<unit_id>.json`, `units/<unit_id>/data.js`, `public/units/<unit_id>/data.js`, `public/units/<unit_id>/data.json`, and run `node scripts/build_database.cjs`.
     5. **Detached 28p Master Textbooks:** Recompile affected detached textbooks (`>= 7.5pt` cover/back legibility, `0px` overflow across `28/28` pages).
     6. **Cloudflare R2 Syncs:** Run `npm run sync:audio:r2` and `npm run sync:pdfs:r2` whenever MP3s or PDFs change (`0` failed), plus `node scripts/verify_sanitization.cjs`, `npm run audit:security`, and `npm run build`.
