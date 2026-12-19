# Deep Research & UX Redesign Dossier: Rethinking "Key Individuals" for Children & Teens on HistoryStep

> **Date:** 19 December 2026  
> **Status:** Deep Research & Diagnosis Complete — Open for Product Direction Sign-Off (Zero Code Written)  
> **Scope:** All Key Stages (**KS1, KS2, KS3 & GCSE** — Ages 5–16) across `historystep.co.uk`  
> **Trigger Surfaces Audited:**
> 1. In-lesson inline name pill & popover (`src/engine/narrative_annotator.js`)
> 2. Dedicated `Key Individuals` flip-card gallery (`src/key_individuals.js`, `src/views.js`, `src/navigation.js`)

---

## 1. Honest Diagnosis: Why It Currently Feels Like "Bloatware"

Your instinct is **100% right** — and auditing both screenshots against the actual codebase (`62` units, `928` entities) explains *why* nobody uses it in its current form.

### A. Seven Structural Failures Exposed by the Audit

1. **Identity Crisis (No Clear Job To Be Done):**
   - Right now, `Key Individuals` sits in the prime **`LEARN`** sidebar slot above `Literary Companion` and `Museum Archive`, yet it behaves like a **static mini-Wikipedia biography wall** that duplicates the exact facts pupils just read (or haven't read yet) in the lesson narrative.
   - Neither a teacher nor a 12-year-old knows *when* or *why* they are supposed to click `Key Individuals` in the sidebar.

2. **Extreme Text Bloat Across Every Age Group (Codebase Audit):**
   - Auditing all **62 units (928 entities)** in `data/*.json` reveals adult-encyclopaedia density:
     - `edexcel_medicine` (36 people): **177 words avg** (up to **221 words** per card).
     - `ks2_anglo_saxons_vikings` (Ages 7–11!): **163 words avg** (up to **192 words** in raw JSON, crudely hacked at runtime by `extractKs2ShortHook`).
     - `cme_new` (27 people): **140 words avg** (up to **198 words**).
     - `medieval_england` (Screenshot 1 & 2, KS3 Year 7): **121 words avg** (up to **161 words** per card).
   - Compare that with our newest unit, `ks1_great_fire_of_london`, which already broke away from the old schema to clean **~30-word child cards** (`summary`, `famous_for`, `cool_clue`, `studio_audio`).

3. **The Inline Popover Violates Reading Flow & Spoils the Story (Screenshot 1):**
   - On Stage 1 of *Crown vs Church* (*"Worldly Chancellor to Archbishop"*), tapping the blue `Thomas Becket` pill drops a tall, **internally scrollable** box over the lesson text containing a dense 4-line summary plus overflowing bullets (`120+ words`).
   - Worse, **it spoils the entire rest of the lesson** right on Stage 1 — revealing his 1164 Clarendon refusal, 6-year exile, 1170 altar murder, canonisation, and Henry II's surrender before the pupil has even read Stage 2!
   - Under **Sweller's Cognitive Load Theory** and **Wikipedia Page Previews / Kindle X-Ray** UX research, popovers exceeding **~50–60 words** (and especially popovers with inner scrollbars) force a child's brain out of *scanning mode* into *deep reading mode*, shattering narrative comprehension through the **split-attention effect**.

4. **3D Flip-Cards Are a Proven Youth & Mobile Anti-Pattern (Screenshot 2):**
   - **Nielsen Norman Group (NN/g)** usability research on card flips documents four fatal flaws — every single one visible in Screenshot 2:
     1. **Hidden Content & Trapped Scrollbars:** Flipping a tall card (`height: 100%`) traps 2–5 dense boxes inside `overflow-y: auto` on `.card-back`, creating nested scroll traps on Chromebooks, tablets, and `390px` phones.
     2. **Zero Side-by-Side Comparison:** Because a flip-card is binary (front *or* back), pupils can never compare two rivals or easily confused figures cleanly.
     3. **Mobile Scroll/Tap Collisions:** Tapping to scroll accidentally flips cards; tapping `Pronounce` or `Portrait Audio` competes with the whole-card `onclick="this.classList.toggle('flipped')"` handler.
     4. **Inconsistent Audio Affordances:** On Screenshot 2 alone, *William the Conqueror* shows `Portrait Audio` + `Pronounce`; *King Henry II* shows only `Pronounce`; the flipped *Thomas Becket* card shows a tiny blue speaker icon with no label.

5. **Adult / Spy-Thriller Framing Repels Children (NN/g Youth UX):**
   - Labels like **`Dossier`**, **`Tap to Open Dossier`**, **`Open Full Card in Dossiers Gallery`**, **`ORIGINS & WORLDVIEW`**, **`KEY ROLES & TURNING POINTS`**, **`STRUCTURAL LIMITATIONS`**, and ALL-CAPS role strings (`FIRST PLANTAGENET KING OF ENGLAND & RULER OF THE ANGEVIN EMPIRE (1154–1189)`) read like a university textbook crossed with an MI5 file.
   - NN/g's studies on **children (7–12)** and **teenagers (13–17)** confirm that teens bounce immediately from walls of dense text and bureaucratic headings, while younger children reject abstract vocabulary — yet teens also reject anything labelled "for kids".

6. **Zero Lesson Filtering (`0 / 62` Units):**
   - Auditing all 62 unit JSONs shows **0 units** tag `key_individuals` by lesson! Opening `Key Individuals` in *Medieval England* dumps everyone from 1066 to 1381 (or in *Medicine*, 36 figures from Hippocrates to Crick & Watson) into one undifferentiated wall.

7. **100% Passive — Zero Retrieval or Thinking Mechanic:**
   - **Dunlosky et al. (2013)** and **Roediger & Karpicke** proved that passive re-reading of notes/biographies sits in the **lowest utility tier** for retention. Right now the gallery asks the pupil to *do nothing* except scroll and passively read prose they already saw in the lessons.

---

## 2. Why We MUST NOT Delete It (The Hidden Goldmine Already Built)

Despite the tired 2024 shell, the underlying dataset is one of HistoryStep's richest commercial assets:

| Existing Asset | Verified Codebase Scale | Commercial / Pedagogical Value |
| :--- | :--- | :--- |
| **Curated Archival Entities** | **928 people & organisations** across **62 units** | Virtually all paired with commercial-cleared, rights-logged museum portraits |
| **Studio-Voiced Portrait Audio** | **268 `portrait_audio` / `cameo_intro` tours** across **49 units** | Ready-made BBC-style British Studio Historian micro-documentaries |
| **KS2 Card Audio Tracks** | **78 pre-recorded MP3s** (`ks2_card_audio_manifest.json`) | Zero-TTS-cost child-friendly audio already synced on R2 |
| **Auto-Linked First Mentions** | Unified `narrative_annotator.js` engine | Automatically recognizes names, aliases, and titles across every lesson without manual markup |
| **Cross-Surface Hooks** | Linked to Timeline, Arcade (`Connections`), `Go Deeper` extensions, and Global Search | Already wired into the curriculum graph |

**Verdict:** Do **not** delete `Key Individuals`. **Strip 70% of the visual/textual bloat and repurpose the 928 portraits + 268 audio clips into two sharp, child-friendly jobs.**

---

## 3. Research Evidence: How Children & Teens Actually Learn People in History

Synthesised from **The Historical Association (*Teaching History*)**, **Rachel Foster** (*"Compressing and rendering: using biography to teach big stories"*), **Christine Counsell** (Historical Significance), **Edexcel/AQA GCSE Examiner Reports**, **Sweller (CLT)**, **Dunlosky (2013)**, and **NN/g Youth UX**:

1. **People Work as *Cognitive Anchors*, Not Standalone CVs (Schema Theory):**
   - Children remember *conflicts, relationships, and choices* ("Henry II's best friend who turned into his fiercest rival"), NOT birth-to-death encyclopaedia biographies.
   - **Relational encoding** — linking a person to *who they clashed with*, *which side they were on*, and *the one decisive thing they did* — creates far stronger long-term memory traces than isolated paragraphs.
2. **The #1 Exam Failure Mode Is *Mixing Up Paired Individuals* (GCSE Examiner Reports):**
   - Edexcel and AQA examiner reports repeatedly flag the exact same error every summer: pupils confuse **Pasteur vs Koch**, **Vesalius vs Harvey**, **Simpson vs Lister**, **Stresemann vs Brüning**, **von Papen vs von Schleicher**, **Harold Godwinson vs Harald Hardrada**, or **Thomas Becket vs Stephen Langton**.
   - A biography wall does nothing to fix this; a **side-by-side "Don't Mix Them Up" contrast** directly attacks it.
3. **Inline Reading Aids Must Obey the "3-Second Glance Rule" (Kindle X-Ray / Wikipedia Previews):**
   - When a 10- or 13-year-old taps a name mid-sentence, they have **one question**: *"Wait — who is this person again, and how do I say their name?"*
   - Answer that in **<= 25–30 words**, zero scrollbar, **spoiler-safe** (who they are *at introduction*, not how they die 4 stages later), and let them return to the sentence in 2 seconds.
4. **Active 60-Second Recall Turns a Dead Tab Into a Habit (Testing Effect):**
   - Giving pupils a 1-tap **"Who Am I?"** visual portrait quiz or **"Match the Role"** blitz right inside the People tab converts a dead reference page into an addictive 60-second revision tool — and it can be **auto-generated from our existing 928 entities with zero manual authoring**.

---

## 4. Recommended v2 Architecture: Two Sharp Jobs, Zero Bloat

### Job 1: Inside a Lesson — The "Quick Cast Peek" (Fixing Screenshot 1)

Transform the inline popover from a scrollable mini-essay into a **3-second Kindle X-Ray card**:

| Element | Current (Screenshot 1) | Proposed v2 ("Quick Cast Peek") |
| :--- | :--- | :--- |
| **Inline Chip Look** | Heavy bright-blue pill with ID-card icon competing visually with bold keywords | Subtle, calm inline chip (lighter tint / softer underline-pill) so prose stays primary |
| **Popover Length** | 120–180 words, scrollable box, cut-off bullets | **Strictly 1–2 short sentences (<= 30 words total)** — NEVER scrolls! |
| **Spoiler Risk** | Spoils murder/ending on Stage 1 | **Identity & Role only** (*"Royal Chancellor to Henry II who became Archbishop of Canterbury"* + 1 concise *Known for* cue, or stage-safe blurb) |
| **Audio Controls** | `Pronounce` at top + `Portrait Audio` buried in footer | Clean 1-row action strip: `[🔊 Say Name]` + `[🎧 Listen (45s)]` (if Portrait Audio exists) |
| **Footer CTA** | `Open Full Card in Dossiers Gallery ->` (jargon!) | Clean subtle link: `See all people in this topic ->` (or omit on KS1/KS2 Calm Read) |

---

### Job 2: The Dedicated Gallery — From "Dossier Wall" to "People Studio" (Fixing Screenshot 2)

Kill the **3D flip-cards**, kill the word **"Dossier"**, kill **"Origins & Worldview"**, and give the page **three clear things a pupil can actually DO** via a clean top bar:

#### 1. Smart Lesson Filter Pills (Auto-Derived — Works on All 62 Units Immediately!)
- Automatically scan each unit's lessons at runtime (using the same name-matcher already in `narrative_annotator.js`) to tag every person with the lesson(s) they appear in.
- Top pill bar: **`All (10)` · `L1 Hastings` · `L2 Castles` · `L3 Becket` · `L4 Magna Carta` · `L5 Black Death`**
- Instant clarity: a Year 7 student studying Lesson 3 taps **`L3 Becket`** and sees just **2 cards (Henry II & Thomas Becket)** instead of 10 random medieval monarchs!

#### 2. Clean, Flat, Age-Calibrated Character Cards (Zero Flip-Cards!)
Replace tall 3D flipping cards with **compact visual cards** where the essential facts are immediately visible (max 30–45 words!), and tapping `More` opens a clean, distraction-free **Detail Drawer / Sheet** (never a hidden flipped backface with a tiny scrollbar):

| Key Stage | Sidebar Name | Card Layout (Visible Immediately — No Flip!) | Word Ceiling |
| :--- | :--- | :--- | :--- |
| **KS1 (Ages 5–7)** | *People in Our Story* | Portrait + Name + `[🔊 Hear Story]` + 1 sentence (*Who*) + 1 fun clue | **<= 30 words** *(already built in `ks1_great_fire_of_london`!)* |
| **KS2 (Ages 7–11)** | *People in the Story* | Clean Trading Card: Portrait + Name + `[🔊 Read Aloud]` + **Who they were** (1 line) + **Famous for** (1 line) + **Cool clue** (1 line) | **<= 40 words** |
| **KS3 (Ages 11–14)** | *Cast of Characters* *(or Key People)* | Portrait + Name + Dates + `[🔊 Say]` + **Role pill** + **1-sentence hook** + **2 short punchy facts** (`<= 12w` each) + `🎧 Portrait Audio` button | **<= 50 words** visible *(extra detail in optional `Read more` sheet)* |
| **GCSE (Ages 14–16)** | *Key People* | Portrait + Name + Dates + **1-line Identity** + **Key Turning Point** (1–2 crisp exam-ready lines) + **Amber "Don't Confuse With..." badge** (when paired) + `🎧 Portrait Audio` | **<= 60 words** visible *(optional `Exam Notes` drawer for limitations/quotes)* |

#### 3. Built-In Active Recall Modes (Giving the Page a Genuine Reason to Exist!)
Add a clean 3-tab switcher right under the header (all powered automatically from existing `key_individuals` data — **zero extra authoring needed for v1**):

1. **`Browse Cast`** — The clean, lesson-filterable visual gallery above.
2. **`Who Am I?` (60-Second Visual Blitz)** — Shows a portrait (or hides the portrait for Hard Mode) + 1 crisp clue + 4 name buttons. Instant streak & feedback.
   - *Codebase bonus:* `quiz_zone.js` already had a stub `Who Am I? (Portraits)` mode that barely fired because it only looked for legacy `"Who is this historical figure?"` questions. Building a true `Who Am I?` engine directly off `key_individuals` lights up **all 62 units (928 portraits)** overnight!
3. **`Compare Two` ("Head-to-Head" / "Don't Mix Them Up")** *(KS3 & GCSE)* — Let a pupil tap **any two people** (or pick a quick-pair like *Henry II vs Thomas Becket*, *Pasteur vs Koch*, *Vesalius vs Harvey*) to place them **side-by-side in 2 clean columns**:
   - **Role & Dates**
   - **What They Did**
   - **Key Difference** (highlights `key_distinction` where present, or contrasts their actions cleanly)
   - *Classroom whiteboard bonus:* Teachers love projecting *"Henry II vs Thomas Becket"* or *"Pasteur vs Koch"* side-by-side for a 2-minute verbal retrieval starter!

---

## 5. Sidebar Architecture Decision (De-Bloating Navigation)

In Screenshot 2, the left sidebar currently puts `Key Individuals` in **`LEARN`** between `Course Cinema` and `Literary Companion`:
- **Option A — Move to `REVISE & RECALL` (Recommended for KS3 & GCSE):**
  - Keeps `LEARN` ultra-focused on active lesson pathways (`Enquiry Lessons`, `Course Cinema`, `Literary Companion`, `Museum Archive`).
  - Places `Key People` / `Cast & Recall` alongside `Quizzing & Flashcards`, `Timeline`, and `Mind Map Studio`, where pupils *expect* quick review, `Who Am I?` practice, and `Compare Two` exam prep.
  - Inline name pills inside lessons still work seamlessly as lightweight 3-second reading helpers during `LEARN`.
- **Option B — Keep in `LEARN` for KS1/KS2 Only (`People in the Story`), Move to `REVISE & RECALL` for KS3/GCSE:**
  - Primary teachers often introduce the 5–6 characters of a topic before/during lessons; secondary pupils mostly use character rosters to revise and avoid mixing people up.
- **Option C — Keep in `LEARN` Everywhere, Just Rename & Upgrade:**
  - Rename `Key Individuals` -> `People in This Topic` / `Key People` once the active `Who Am I?` and `Compare Two` tools justify top-level real estate.

---

## 6. Zero-Rewrite vs. Full-Polish Rollout Strategy

A major advantage of this design is that **Phase 1 works across all 62 units (928 entities) immediately via UI & runtime formatting (`$0.00` TTS cost, zero manual rewriting of 62 JSON files)**:

- **Phase 1 (Engine & UX Overhaul — Instant App-Wide Impact across all 62 units):**
  1. Redesign the **inline popover** (`narrative_annotator.js`) to the 3-second, zero-scrollbar, <= 30-word **Quick Cast Peek** (extracting clean role + 1-line summary without bullets/overflow, plus calmer inline chip styling).
  2. Replace the **3D flip-card wall** (`key_individuals.js`) with clean flat age-calibrated cards + slide-over detail sheet + **auto-derived Lesson Filter pills**.
  3. Add the **`Who Am I?` (60s visual recall)** and **`Compare Two` (side-by-side)** tabs inside the People view (and unify the audio controls so `Say Name` and `Portrait Audio` follow one clean pattern).
  4. Re-position sidebar placement (`LEARN` vs `REVISE & RECALL`) and drop all `"Dossier"` / `"Origins & Worldview"` jargon.
- **Phase 2 (Optional Curated Polish on Flagship Units):**
  - Add short hand-crafted `spoiler_safe_hook` (15–20w) and curated `compare_pairs` (e.g., *Pasteur vs Koch*, *Vesalius vs Harvey*, *Henry II vs Becket*, *William vs Harold*) starting with `medieval_england` and core GCSE units.
