# Deep Research & Product Audit: Transforming Quick Stories into an Evidence-Grounded Revision Engine (v3 Blueprint)

> **Date:** December 2026  
> **Scope:** Quick Stories Audio-Visual Player, Active Recall Mats, Printable Revision Packs (`Guided_Quick_Story_Pack.pdf`), and Guided Revision Integration across KS2, KS3, and GCSE on **HistoryStep (The History Revision Hub)**  
> **Companion Blueprint:** [deep_research_gcse_revision_funnel_and_exam_ux.md](./deep_research_gcse_revision_funnel_and_exam_ux.md)

---

## Executive Summary & Strategic Verdict

### Is Quick Stories *"where pupils carry out revision"*?
**No — Quick Stories is Phase 1 (Dual-Coded Schema Refresh + First-Pass Retrieval Bridge), NOT the complete revision episode.**

When pupils listen to a condensed 90–170 second audio story or skim a 6-card summary sheet, they rapidly build **retrieval strength** (a warm feeling of *"Oh yeah, I recognise that"*). Under **Bjork & Bjork’s New Theory of Disuse** and **Dunlosky et al.’s (2013)** synthesis of study techniques, mistaking that familiarity for durable **storage strength** creates a **"fluency illusion"** that collapses under exam-hall pressure. Listening alone is a low-to-moderate utility warm-up unless it immediately triggers effortful **active retrieval** and **exam-tariff transfer**.

Quick Stories becomes genuinely high-impact when it performs **three disciplined jobs** inside a 5-minute warm-up before handing straight off to [src/gcse_guided_revision.js](../../src/gcse_guided_revision.js):
1. **Rebuild Chronology & Schema Fast (2–3 min):** Use Mayer-compliant dual coding (concise spoken British narration + zooming archival plates + sparse structural graphics) to restore a "rusty" mental timeline without overwhelming working memory.
2. **Interrupt Passive Listening with Active Generation:** Break continuous playback with a brief **interpolated check** (preventing mind wandering) and replace passive "tap-to-peek" blanks with **honest post-listening retrieval** (`Cover → Recall → Self-Score`).
3. **Close the Loop into Revision:** Pass Quick Check and Recall scores out of the Cinema iframe into `localStorage` (`postMessage`) and launch the pupil straight into **Step 1: Quick Recall** and **Step 2: Exam Application** without re-explaining what they just watched.

### Live Codebase Audit: 5 Verified Gaps Holding Quick Stories Back

An end-to-end audit of the live codebase (`data/`, `public/data/infographics_manifest.json`, `scripts/`, and `src/`) uncovered five concrete structural disconnects:

| # | Verified Gap | Live Codebase Evidence | Pedagogical / UX Impact |
| :--- | :--- | :--- | :--- |
| **1** | **Printable PDF vs Cinema Audio Mismatch (30%–59% Missing)** | `scripts/generate_quick_story_pack_pdf.cjs` (`55` packs in `src/verified_pdf_manifest.js`) blanks the first 2 `<strong>` tags per card from legacy `visual_story_sheet` (~150w), while Cinema plays separate 10-beat scripts (~380w). Audit across 5 Cinema units: `edexcel_medicine` **182/310 (59%)**, `eee` **83/144 (58%)**, `weimar_nazi_germany` **95/190 (50%)**, `interwar_ww2` **30/69 (43%)**, `gcse_cold_war` **42/139 (30%)** of PDF blanks never appear verbatim in the audio. Plus `🎧 Listen & Fill In` has **zero QR codes**. | Pupils printing the booklet and pressing Play in the app cannot find half their missing answers in the narration; low-value phrases (e.g., *`for over 250 years`*) get blanked mechanically. |
| **2** | **3-Way Estate Fragmentation & Stale Tracker** | Across 58 units: `31` Cinema v2 units live in `public/data/infographics_manifest.json` (`372` Cinema HTML sheets) vs `27` legacy 6-card/4-card sheets (`232` legacy HTML sheets). Meanwhile `4` already-built JSONs in `data/quick_story_cinema/` (`ks2_stone_to_iron_age`, `ks2_romans`, `ks2_ancient_greece`, `us_civil_rights`) lack `cinemaMode: true` in the manifest, and `.agents/CINEMA_V2_ROLLOUT_TRACKER.md` still reads `17 / 43`. | Half the curriculum delivers a markedly weaker legacy experience; 4 completed Cinema builds are sitting invisible to pupils. |
| **3** | **Passive "Tap-to-Peek" Blanks Instead of Retrieval** | Both `scripts/components/render_cinema_quick_story.cjs` (lines 1590–1615) and `scripts/sync_visual_story_sheets.cjs` (lines 1134–1197) implement `Fill the Blanks` / `Test Me` purely as `b.classList.toggle('is-rev')` — peeking with no typed/mental commitment, no `Got it / Missed it` self-mark, and no score. | Pupils skim, tap, nod *"knew that"*, and never test genuine memory or track missed terms. |
| **4** | **Dead-End Iframe Telemetry** | `render_cinema_quick_story.cjs` (lines 1617–1654) runs `#qc-modal` (`60s Quick Check`) in an isolated iframe and discards the score on close (`closeQuickCheck()`). It never updates Spec Confidence, spaced-repetition scheduling, or `src/gcse_guided_revision.js`. | A pupil can score 3/3 (or 0/3) on a Quick Story and the main revision planner knows nothing about it; finishing the story offers no direct continuation into Guided Recall. |
| **5** | **Legacy Sheet Cognitive-Load & TTS Regressions** | Legacy sheets (`27` units) read full prose cards aloud while displaying identical text (violating Mayer’s **Redundancy Principle**), include **zero** Quick Check items, and retain a `window.speechSynthesis` fallback (`sync_visual_story_sheets.cjs` lines 933–951) that conflicts with the Zero Browser-TTS policy. | Redundant on-screen prose clogs working memory; missing audio falls back to robotic browser speech. |

---

## 1. Cognitive Science of Short-Form Audio-Visual Revision

### 1.1 Why Cinema v2 Beats Legacy Cards (Mayer’s CTML)
Richard Mayer’s **Cognitive Theory of Multimedia Learning (CTML)** rests on dual-channel processing (auditory/verbal and visual/pictorial) and limited working-memory capacity. Compared directly against legacy 6-card sheets, our **10-beat Cinema v2 architecture** already aligns cleanly with four core CTML principles:
- **Modality Principle:** Narrating historical events via composed British Studio audio while eyes inspect an archival photograph or sparse structural card (`pair`, `clash`, `strip3`, `verdict3`) splits cognitive load across auditory and visual channels instead of overloading the visual reading channel.
- **Redundancy Principle:** Legacy 6-card sheets display full paragraph prose while reading that exact prose aloud word-for-word—forcing eyes and ears to compete over identical verbal streams. Cinema v2 turns **Closed Captions OFF by default** (`document.body.classList.add('cc-off')`) and replaces full prose with 2–4 punchy visual signposts on the left pane.
- **Coherence & Spatial Contiguity:** Stripping decorative clutter and zooming directly onto verified archival details (`scale: 1.52–1.68` at hand-targeted `(originX, originY)` coordinates) keeps attention anchored to the exact visual evidence the narrator is describing.

### 1.2 The Missing Half: Segmenting + Generative Activity
Clean multimedia presentation still fails if learners watch passively. **Fiorella & Mayer’s (2015/2016) Generative Learning Theory** demonstrates that deep retention requires learners to actively **select, organize, and integrate** material—and that pupils almost never perform those generative acts spontaneously during audio/video playback.

Two complementary mechanisms bridge passive watching to active learning:
1. **Mayer’s Segmenting Principle:** Breaking a continuous stream into bounded conceptual chunks with learner-controlled pauses allows working memory to clear and consolidate before the next chunk arrives.
2. **Interpolated Testing (Szpunar, Khan, & Schacter, 2013 *PNAS*; Jing, Szpunar, & Schacter, 2016; Yang et al. meta-analysis):** Inserting brief retrieval micro-checks mid-stream cuts task-unrelated mind wandering dramatically, lowers perceived test anxiety and mental effort, and drives two distinct gains:
   - **Direct testing effect:** Strengthens memory for the segment just heard.
   - **Forward (indirect) effect:** Primes attention and improves encoding of the *remaining* beats after the pause.

For a **2–3 minute Quick Story**, we do **not** want heavy interruptions every 20 seconds (which ruins narrative immersion and BBC Radio 4 pacing). Instead, **one crisp 15-second midpoint pause** right before the historical turning point (e.g., after Beat 4 or Beat 5) captures Szpunar et al.’s anti-wandering and forward-encoding benefits without fracturing the story.

### 1.3 Why "Listen & Fill in the Blanks Simultaneously" Fails (Sweller’s CLT)
The current `Guided Quick Story Pack` instructs pupils to **`🎧 Listen & Fill In`** on a dense 6-card sheet. Under **John Sweller’s Cognitive Load Theory**, asking a pupil to listen to continuous audio while scanning a worksheet to fill missing words creates a double cognitive bottleneck:
- **Transient Information Effect:** Spoken audio disappears the instant it is uttered. If a pupil pauses to spell *`Stresemann`* or hunts for which card matches the sentence they just heard, subsequent spoken sentences vanish unencoded.
- **Split-Attention Effect:** Visually searching across six 2×3 boxes for the next blank (`W______`) while decoding spoken narrative divides visual and auditory attention, spiking extraneous load and turning the exercise into frantic dictation rather than historical understanding.

Meta-analytic evidence draws a sharp line here:
- **Guided notes / cloze** (*Konrad et al., 2009*; *Haydon et al., 2011*) show moderate-to-large gains **specifically for scaffolding live classroom lectures** where students otherwise fail to record accurate notes—especially for pupils with SEND. They are far weaker as a **revision** technique when decoupled from memory retrieval.
- **Post-listening generative retrieval & graphic-organiser completion** (*Nesbit & Adesope, 2006*; *Dexter & Hughes, 2011*, reporting average effect sizes of **$d = 0.60\text{–}1.00$** on conceptual comprehension and retention) show strong gains when learners **listen/study first, close or fold the cue, and reconstruct causal links or relational structures from memory**.

### 1.4 UK History Pedagogy Alignment (Ofsted, Kate Jones, Oliver Caviglioli)
- **Ofsted (*History Research Review*, 2021; *Rich Encounters with the Past*, 2023):** Substantive facts (names, dates, Acts) only stick when woven into chronological **"sense of period"** and second-order causal structures. Quick Stories must test **causal links and chronological order**, not isolated decorative trivia.
- **Oliver Caviglioli (Dual Coding):** Visual schematics work best when arrows and spatial layouts carry causal meaning (*Cause → Trigger → Consequence*). When we test pupils after a Quick Story, blanking the **causal bridge or outcome** yields far higher historical transfer than blanking random adjectives or durations.
- **Kate Jones (*Retrieval Practice*):** Practical classroom revision pairs a brief stimulus with closed-book retrieval (*Brain Dump*, *Revision Clock*, or *Cops & Robbers*), followed by **honest red-pen self-checking** against a model so pupils immediately see what they knew versus what they missed.
- **Lessons from GCSEPod & Seneca:** UK students praise **GCSEPod** for 3-minute audio-visual "pods" on the bus or before bed, and praise **Seneca** for low-friction entry—but GCSE examiners and student feedback both confirm that pods alone create passive overconfidence unless paired immediately with retrieval checks and exam-style application.

---

## 2. Age-Calibrated Quick Story Architecture (KS2 vs KS3 vs GCSE)

Cognitive science is not age-blind. **Karpicke, Blunt, Smith, & Karpicke (2014)** and **Karpicke et al. (2016)** demonstrated a decisive developmental boundary:
- When primary-aged children (Year 4–5 equivalent) read or hear material and are asked for **unguided free recall** on a blank page, they retrieve on average only **~9%–10%** of key ideas—and because retrieval fails, the long-term testing effect disappears completely.
- When those same children receive **scaffolded / guided retrieval** (partially completed concept maps, structured question prompts, or cued choices), initial retrieval success jumps to **≥50%**, unlocking robust delayed retention days later.

Accordingly, **Quick Stories v3** must calibrate beat length, checkpoint scaffolding, and post-story recall across Key Stages:

| Dimension | KS2 (Ages 7–11) | KS3 (Ages 11–14) | GCSE (Ages 14–16) |
| :--- | :--- | :--- | :--- |
| **Primary Pedagogical Role** | Story immersion & secure chronological sequencing | Causal chain comprehension & "Sense of Period" | Rapid "Rusty Topic" schema refresh → Exam Funnel entry |
| **Cinema Beats & Length** | **6 beats** (~75–90s, matching `data/quick_story_cinema/ks2_ancient_egypt.json`) | **6–8 beats** (~110–130s) | **10 beats** (~150–170s, matching `edexcel_medicine.json`) |
| **Mid-Story Interpolated Check** | 1 gentle **"Story Detective Pause"** at Beat 3 (3-option visual/clue tap with instant encouraging feedback) | 1 **"Pause & Predict"** check at Beat 4 (causal prediction before the turning point) | 1 crisp **"15s Midpoint Check"** at Beat 4/5 (optional toggle *"Skip pauses"* for audio-only listening) |
| **Post-Story Retrieval Mode (Karpicke-Calibrated)** | **Scaffolded Only (Zero Blank-Page Recall):** 3-question Story Detective Check + 4-Card Tap-to-Order Sequence | **Semi-Scaffolded:** Causal Bridge Recall (*"Why did Stage 2 trigger Stage 3?"*) + Honest Self-Check on 6–8 key terms | **Effortful Recall + Transfer:** Honest Self-Check (`✓ Knew it` / `✗ Missed it`) + 3-Q Check + **1-Click Handoff** into Guided Revision (`Step 1: Quick Recall` + `1 Exam Question`) |
| **Vocabulary & Tone** | Concrete human scenes; child-friendly labels (*Story Detective Check*); strict KS2 safeguarding fence | Narrative momentum; dual-view/contrast framing; zero patronising memes | Examiner-authentic precision; zero mark tariffs inside spoken audio; AO1–AO4 awareness in finale |

> **Zero TTS Re-Spend Principle:** Every digital v3 upgrade—the midpoint pause overlay, the honest self-check mat, the `postMessage` telemetry bridge, and the Guided Revision handoff—runs **100% in HTML/JS on top of existing `lXX_cinema.mp3` audio files at `$0.00` TTS cost**, pausing playback cleanly at an existing `beat.startSec` boundary.

---

## 3. The Quick Stories v3 Digital Blueprint (Closing the Revision Loop)

### Feature 1 — Zero-TTS Mid-Story Interpolated Micro-Check (1 Clean Pause)
- **Trigger:** When playback crosses `midpointBeatIdx` (typically Beat 4 or Beat 5 in a 10-beat GCSE story, Beat 3 in KS2) **and** the pupil has not enabled `Skip pauses`:
  - `audio.pause()` cleanly at the exact `beat.startSec` boundary before the next speaker starts.
  - Slide in a compact, dark-glass **"15s Pause & Check"** card inside `#photo-stage` / overlay: 1 sharp multiple-choice or True/False prediction question drawn from `cinemaLesson.midpointCheck` (with automatic fallback to `quickCheck[0]` on existing units until custom midpoint prompts are added).
  - On tap: show a 1-sentence feedback bar (`✓ Exact reason...` or `Close — here's why...`) and an auto-advance / **"▶ Resume Story"** button.
- **Opt-Out Control:** A subtle header pill (`⏸ Pauses: On / Off`) lets pupils listening passively on a commute play straight through uninterrupted.

### Feature 2 — Upgrading "Fill the Blanks" to Honest "Cover, Recall & Score"
Replacing the current `qs-blank` tap-to-peek toggle in `render_cinema_quick_story.cjs` (lines 1590–1615) requires zero extra authoring and immediately fixes the fluency illusion:
1. **Meaningful Blanks (Causal + Proper Noun Priority):** On Cinema units, align Revision Sheet card blanks to the **core historical entities and causal outcomes actually spoken in the Cinema script** (or render the Sheet view directly from the Cinema `graphics` + `beats` summary so screen and audio match 100%).
2. **Active Recall Loop inside the Sheet View:**
   - **Step A — Recall Attempt:** Clicking `🧠 Test Me (Cover & Recall)` masks the key terms AND adds a clean, optional 1-line mental/typed check mode:
     - **Quick Self-Test (Default, mobile-friendly):** Pupil recalls mentally (or says aloud—exploiting MacLeod et al.’s **Production Effect**), taps a masked pill to reveal the answer, and sees two tiny inline buttons: **`✓ Knew it`** | **`✗ Missed it`**.
     - **Strict Typed Mode (Desktop toggle):** Optional short text input for exact dates/proper nouns with typo-tolerant matching (mirroring Educake’s approach).
   - **Step B — Live Score & Retry Round:** Header pill displays `Recalled: 7 / 10`. Any `✗ Missed it` item stays highlighted in amber with a **`↻ Retry 3 Missed`** button at the top of the sheet.

### Feature 3 — `postMessage` Telemetry Bridge & Direct Guided-Revision Handoff
Right now, `render_cinema_quick_story.cjs` runs inside `#infographic-frame` and discards the pupil's `60s Quick Check` result (`qcS / QC.length`) the instant `#qc-modal` closes. Fix this with a clean, **100% local, zero-GDPR** origin-checked bridge:
- **Iframe → Parent (`window.parent.postMessage`):**
  ```js
  {
    type: 'hh-quick-story-result',
    unitId,
    lessonId,
    watchedToEnd: Boolean,
    midpointCorrect: Boolean | null,
    quickCheckScore: Number,
    quickCheckTotal: Number,
    recallScore: Number | null,
    recallTotal: Number | null,
    missedTerms: String[],
    timestamp: Number
  }
  ```
- **Parent Handling (`src/infographic_viewer.js` + `src/gcse_guided_revision.js`):**
  - Validate `event.origin === window.location.origin`.
  - Persist latest summary in `localStorage` under `hh_quick_story_progress_v1` (zero server transmission, 100% compliant with UK GDPR and the Children’s Code).
  - **Smart Finale CTA:** At the end of `#qc-modal` (and in `#end-choices`), replace the generic `"✍️ Full Lesson"` dead-end with a context-aware button:
    - If GCSE Guided Revision exists for that lesson: **`"⚡ Next: 5-Min Quick Recall & Exam Q →"`** — closes the modal and launches `openGuidedRevisionSession(unitId, lessonId)` **pre-skipped past Step 0 (Recap)** directly into **Step 1: Quick Recall** (because the pupil just completed the Quick Story!).
    - Surface a subtle `"✓ Quick Story 3/3"` badge on the lesson card / Guided Revision launcher so pupils see their effort counted.

### Feature 4 — Unifying the Estate (Immediate Wins + Rollout Sequence)
1. **Immediate `$0.00` Manifest Fix:** Wire the `4` already-authored Cinema JSONs (`ks2_stone_to_iron_age`, `ks2_romans`, `ks2_ancient_greece`, `us_civil_rights`) with `cinemaMode: true` in `public/data/infographics_manifest.json` and bring `.agents/CINEMA_V2_ROLLOUT_TRACKER.md` up to date (`35 / 58` total units or accurate phase breakdown).
2. **Eliminate Browser-TTS Violation:** Remove `speakFallbackStep()` (`window.speechSynthesis`) from `scripts/sync_visual_story_sheets.cjs` (lines 933–951) and replace missing-MP3 fallback with a clean status message while ensuring all active sheets use pre-synthesized Studio or Edge Neural MP3s (`en-GB-SoniaNeural` / `en-GB-RyanNeural`) synced to Cloudflare R2.
3. **Complete Remaining Units:** Prioritise the remaining **3 GCSE units** (`aqa_conflict_ww1`, `aqa_power_people`, `maos_china`), followed by the **12 KS3 units** (6–8 beat format) and remaining **8 KS2 units** (6-beat Detective format).

---

## 4. Verdict on the Printable PDF (`Guided Quick Story Pack`)

### Why the Current 55 PDFs Need Radical Surgery or Retirement
Inspecting `scripts/generate_quick_story_pack_pdf.cjs` reveals three compounding flaws that explain why the feature feels disjointed:
1. **30%–59% Audio Mismatch:** Every page promises **`🎧 Listen & Fill In`**, yet the text comes from the older 6-card `visual_story_sheet` while the live player narrates the Cinema 10-beat script. Nearly half to three-fifths of the blanks in flagship units (`edexcel_medicine`, `eee`, `weimar_nazi_germany`) are never spoken verbatim in the audio.
2. **No QR Link to Audio:** A pupil holding the printed booklet at home has no scannable QR code taking them directly to that lesson's audio track—unlike our Gen-2 Retrieval Companions, which include per-lesson QR codes.
3. **Wrong Cognitive Timing (Live Cloze) + Booklet Overlap:** Asking pupils to hunt for blanks *while* audio plays triggers Sweller’s Split-Attention and Transient Information effects. Meanwhile, schools already receive **three distinct, high-value booklets** per unit:
   - **Master Classroom Textbook** (pure narrative reading)
   - **Pupil Workbook** (double-page classroom lessons & writing tasks)
   - **Gen-2 Master Knowledge Retrieval Companion** (spaced retrieval quiz pack + separate Answer Key)

Adding a 4th multi-page booklet that is essentially a gapped summary sheet muddies the product proposition unless its role is razor-sharp.

### Two Concrete Paths Forward (User Decision)

#### Option A (Recommended) — Clean 3-Booklet Ecosystem + QR-Linked 1-Page **"Listen, Fold & Recall"** Revision Mat
- **Retire the standalone multi-page `Guided_Quick_Story_Pack.pdf` booklet** from the default school resource shelf so teachers and pupils have **3 unmistakable print pillars** (Textbook, Workbook, Retrieval Companion).
- **Upgrade the built-in `🖨️ Print A4` Mat inside every Quick Story** (and optionally offer a lightweight unit print sheet) into a **1-page Listen-Then-Recall Mat** generated directly from `data/quick_story_cinema/<unit>.json`:
  - **Top-Right Audio QR Code:** Links directly to `https://historystep.co.uk/?unit=<unitId>&lesson=<num>&open=quick_story` so any pupil with a phone/tablet can scan and listen in 2 seconds.
  - **Top 2/3 — Clean Dual-Coded Story Reference:** The Cinema story beats + Caviglioli diagrams + 3 key terms (no live cloze distractions while listening).
  - **Bottom 1/3 — Dotted "Fold Here • Listen First, Then Recall" Strip:**
    1. **3 Causal Chain Gaps** (*"Because of _______ → _______ collapsed"* — testing causal logic, not arbitrary bold nouns).
    2. **3-Bullet "60-Second Brain Dump"** (GCSE/KS3) or **3 Scaffolded Clue Prompts** (KS2) aligned with Kate Jones and Karpicke (2014).
    3. **Self-Check Traffic Light** (`Red / Amber / Green`) + QR prompt to run the online `60s Quick Check`.

#### Option B (Alternative) — Rebuild the Multi-Page PDF as a **"QR Audio Revision Atlas"**
Keep the multi-page saddle-stitch booklet (`scripts/generate_quick_story_pack_pdf.cjs`), **but** rebuild it completely so it is 100% honest and pedagogically sound:
- Generate every page directly from `data/quick_story_cinema/<unit>.json` (`0%` audio mismatch).
- Add a per-lesson **QR code** in the top-right header (`Scan to Play 2-Min Audio`).
- Replace simultaneous first-letter cloze (`convertProseToGuidedBlanks`) with a **2-Step Post-Listening Page**: Top = clean visual beats; Bottom = **After Listening: Fill the 3 Causal Links + 3-Question Quick Check**.
- Move the Answer Key out of the back of the pupil booklet into a separate printable Answer Sheet (matching Gen-2 Retrieval Companion discipline) so pupils cannot simply flip back 2 pages while filling in blanks.

---

## 5. Phased Implementation Roadmap (Zero-Waste Order)

| Phase | Scope & Files | TTS Cost | Outcome |
| :--- | :--- | :--- | :--- |
| **Phase 0: Immediate Estate Cleanup** | Wire `4` built Cinema units (`ks2_stone_to_iron_age`, `ks2_romans`, `ks2_ancient_greece`, `us_civil_rights`) in `public/data/infographics_manifest.json`; refresh `.agents/CINEMA_V2_ROLLOUT_TRACKER.md`; remove `window.speechSynthesis` fallback from `scripts/sync_visual_story_sheets.cjs`. | **$0.00** | Zero invisible Cinema builds; zero browser-TTS policy violations; accurate rollout tracker. |
| **Phase 1: Quick Stories v3 Engine** | Update `scripts/components/render_cinema_quick_story.cjs`, `src/infographic_viewer.js`, and `src/gcse_guided_revision.js` to add: (1) `postMessage` local telemetry bridge, (2) 1-click **"Continue to Quick Recall & Exam Q"** handoff (skipping Step 0 Recap), (3) Honest **"Cover, Recall & Score"** (`✓ Knew it` / `✗ Missed it` + Retry) on the Revision Mat, and (4) 1-pause Midpoint Check support (with `"Skip pauses"` toggle). Recompile existing Cinema HTML sheets via `sync_visual_story_sheets.cjs`. | **$0.00** | Transforms all 35 existing Cinema units into true active-recall + Guided Revision launchpads overnight. |
| **Phase 2: Printable Mat / PDF Decision** | Execute **Option A** (retire 55 legacy cloze packs from default shelf + upgrade `Print A4` mat to QR-linked "Listen, Fold & Recall") **or Option B** (rewrite `scripts/generate_quick_story_pack_pdf.cjs` from Cinema JSONs with QR codes & separate Answer Key). | **$0.00** | 100% alignment between printed sheets and spoken audio; eliminates split-attention cloze traps. |
| **Phase 3: Complete Remaining Units** | Author & compile Cinema v2 scripts for remaining **3 GCSE** (`aqa_conflict_ww1`, `aqa_power_people`, `maos_china`), **12 KS3** (6–8 beats), and **8 KS2** (6 beats) units in small batches. | Studio / Edge Neural TTS | 100% unified Quick Stories v3 across every Key Stage and exam board. |

---

## 6. References & Evidence Base

1. **Bjork, R. A., & Bjork, E. L. (1992; 2011).** *A new theory of disuse and an old theory of stimulus fluctuation* / *Making things hard on yourself, but in a good way: Creating desirable difficulties to enhance learning.* (Retrieval strength vs storage strength; fluency illusion).
2. **Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013).** *Improving students' learning with effective learning techniques: Promising directions from cognitive and educational psychology.* Psychological Science in the Public Interest, 14(1), 4–58.
3. **Education Endowment Foundation (2021).** *Cognitive Science Approaches in the Classroom: A Review of the Evidence.* London: EEF.
4. **Education Endowment Foundation (2025).** *Metacognition and Self-Regulated Learning* (2nd Edition, Guidance Report). London: EEF.
5. **Fiorella, L., & Mayer, R. E. (2015; 2016).** *Learning as a Generative Activity: Eight Learning Strategies that Promote Understanding.* Cambridge University Press.
6. **Haydon, T., Mancil, G. R., Kroeger, S. D., McLeskey, J., & Lin, W.-Y. J. (2011).** *A review of the effectiveness of guided notes for students who struggle learning academic content.* Preventing School Failure, 55(4), 226–231.
7. **Jing, H. G., Szpunar, K. K., & Schacter, D. L. (2016).** *Interpolated testing influences focused attention and improves integration of information during a video-recorded lecture.* Journal of Experimental Psychology: Applied, 22(3), 305–318.
8. **Jones, K. (2019; 2021).** *Retrieval Practice: Research & Resources for Every Classroom* & *Retrieval Practice 2.* John Catt Educational.
9. **Karpicke, J. D., Blunt, J. R., Smith, M. A., & Karpicke, S. S. (2014).** *Retrieval-based learning: The need for guided retrieval in elementary school children.* Journal of Applied Research in Memory and Cognition, 3(3), 198–206.
10. **Karpicke, J. D., Blunt, J. R., & Smith, M. A. (2016).** *Retrieval-based learning: Positive effects of retrieval practice in elementary school children.* Frontiers in Psychology, 7, 350.
11. **Konrad, M., Joseph, L. M., & Eveleigh, E. (2009).** *A meta-analytic review of guided notes.* Education and Treatment of Children, 32(3), 421–444.
12. **MacLeod, C. M., Gopie, N., Hourihan, K. L., Neary, K. R., & Ozubko, J. D. (2010).** *The production effect: Delineation of a phenomenon.* Journal of Experimental Psychology: Learning, Memory, and Cognition, 36(3), 671–685.
13. **Mayer, R. E. (2021).** *Multimedia Learning* (3rd Edition). Cambridge University Press. (Modality, Segmenting, Coherence, Spatial Contiguity, and Redundancy principles).
14. **Nesbit, J. C., & Adesope, O. O. (2006).** *Learning with concept and knowledge maps: A meta-analysis.* Review of Educational Research, 76(3), 413–448; **Dexter, D. D., & Hughes, C. A. (2011).** *Graphic organizers and students with learning disabilities: A meta-analysis.* Learning Disability Quarterly, 34(1), 51–72.
15. **Ofsted (2021; 2023).** *Research Review Series: History* & *Rich Encounters with the Past: History Subject Report.*
16. **Sweller, J., Ayres, P., & Kalyuga, S. (2011).** *Cognitive Load Theory.* Springer. (Transient information effect; split-attention effect).
17. **Szpunar, K. K., Khan, N. Y., & Schacter, D. L. (2013).** *Interpolated memory tests reduce mind wandering and improve learning of online lectures.* Proceedings of the National Academy of Sciences (PNAS), 110(16), 6313–6317.
