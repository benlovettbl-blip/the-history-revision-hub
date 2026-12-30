---
name: Historical Narrative Prose Engine
description: Canonical storytelling, flexible lesson-level pacing, 5 disciplinary enquiry arcs, 6 mix-and-match block modes, 6 natural opening moves, anti-engine-syndrome craft, first-mention clarity, and pre-TTS fact/chronology verification for authoring or upgrading narrative_blocks across KS1, KS2, KS3, GCSE, IGCSE, OCR, and A-Level on HistoryStep.
---

# Historical Narrative Prose Engine (Anti-Template Craft Standard)

## Trigger
Activate this skill whenever:
- authoring new `narrative_blocks` for any unit across KS1, KS2, KS3, GCSE (`1HI0`, `8145`, `J198`), IGCSE (`0470`, `4HI1`), or A-Level (KS5);
- auditing, remediating, or rewriting existing narrative blocks for factual, chronological, clarity, or craft flaws;
- reviewing prose quality before committing to paid Studio TTS (`sync_unit_studio_media.mjs`) or textbook/workbook compilation.

> **Prose Lock & Freeze Guard:** Always check `.agents/classroom_freeze.json` first and honour `AGENTS.md` §4.3. **Never** rewrite voiced `narrative_blocks` *solely* to chase cosmetic Flesch-Kincaid or 3+ syllable tenths. Fix real historical inaccuracies, unintroduced actors, backwards reveals, exam-spec gaps, rubric leaks, or safeguarding flaws — then co-adapt hashes/Spotlight/Visual Story Sheets and auto-run delta Studio TTS (`--batch` where supported) for `<= 15` clips; pause for user sign-off only when `> 15` new paid Studio TTS clips are required (`AGENTS.md` §2.1).

---

## 1. Core Philosophy: Craft Toolkit, Not a Sausage Machine

A pupil studying six HistoryStep units from Year 7 to Year 11 must feel they are reading a vivid, trustworthy historian — **never** spotting the same formula repeating underneath every lesson (*"repetitive engine syndrome"*).

* **Keep load-bearing invariants rock-solid:** 1-to-1 alignment between `narrative_blocks[i]`, `workbook_stages[i]`, and `causal_domino_spine.stages[i]`; answerability of every Stage Question directly from its block; cite-or-silence factual integrity; and print-safe lesson lengths.
* **Keep prose shape genuinely varied:** Vary block weight, paragraph split, enquiry arc, camera angle, and opening move to fit *that specific history*. Never force all 5 blocks of a lesson into identical 45w + 45w rectangles or the same 4-beat recipe.

---

## 2. Flexible Lesson-Level Word Rhythm & Paragraph Pacing

Keep the tight classroom/print ceilings — **do not bloat lessons** — while shifting from starved `70–75w` compression to natural tempo across the 5 blocks.

| Cohort | Per-Block Sweet Spot | Core Block Cap | Stage 1 (World-Builder) & Stage 5 (Landing) Flex | Lesson Total Guide (5 Blocks) | Sentence & Paragraph Rhythm |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **KS1 (Y1 / Y2)** | `25–45w` / `35–60w` | `55w` / `75w` | Same as core cap | `120–260w` | `1–2` `<p>`; avg `<= 10.5` / `<= 12w/s` |
| **KS2 Lower (Y3–4)** | `60–80w` | `85w` | Same as core cap | `300–400w` | `1–2` `<p>`; avg `10–13w/s` (`<= 22w`) |
| **KS2 Upper (Y4–6)** | `68–88w` | `92w` | Same as core cap | `340–440w` | `1–2` `<p>`; avg `11–15w/s` (`<= 22w`) |
| **KS3 (Y7–9)** | **`85–105w`** *(avoid `< 75w` starvation)* | `105w` | **Stage 1 `<= 115w` · Stage 5 `<= 120w`** | **`430–505w`** | `>= 2` `<p>` on `>= 85w` blocks (`3` max); avg `12–16w/s` (`<= 25w`) |
| **GCSE / IGCSE / OCR** | **`90–115w`** | `115w` | **Stage 1 & 5 `<= 125w`** *(dense spec stages)* | **`475–575w`** | `>= 2` `<p>` (`3` max); avg `14–18w/s` (`<= 28w`) |

### Break the Robotic `45w + 45w` Twin-Paragraph Habit
Keeping `>= 2` paragraphs prevents intimidating walls of text on mobile and SEND screens, **but** splitting every block 50/50 creates visual and oral monotony. Rotate paragraph splits to match dramatic tension:
* **Scene + Kicker (`65w + 25w`):** Build the situation cleanly in Paragraph 1, then land a crisp 1–2 sentence turn, contradiction, or consequence on its own paragraph.
* **Claim + Proof (`25w + 65w`):** Open with a sharp historical tension or paradox, then unpack the concrete evidence underneath.
* **Balanced Contrast (`45w + 45w`):** Ideal for explicit before/after or two-sided clashes.
* **Three Crisp Beats (`35w + 35w + 35w`):** Reserved for dense `105–120w` Stage 1 world-builders, multi-step turning points, or Stage 5 reckonings.

---

## 3. Five Disciplinary Enquiry Arcs (Match the Shape to the History)

Before drafting Block 1, choose the **lesson arc** that fits the enquiry question — do not force a thematic or historiographical lesson into a fake ticking clock:

1. **Narrative Drama Arc** (*How did X unfold?*) — Classic forward turning-point story (`Setup → Complication → Crisis → Turning Point → Aftermath`). *Examples: 1066, Gunpowder Plot, Cook’s 1768–1770 voyage.*
2. **Causal Web Arc** (*Why did X happen?*) — Blocks 1–4 each examine a distinct causal driver (economic, ideological, strategic, immediate trigger), and Block 5 weighs how they interlocked.
3. **Lived-Experience Mosaic** (*What was life like / how diverse was X?*) — Cuts across distinct places, classes, genders, or communities with thematic stage badges rather than forced chronology (*Baghdad / Cairo / Córdoba; queens, merchants, and parish women*).
4. **Detective / Evidence Arc** (*How do we know X?*) — Opens directly from a real surviving clue or archaeological puzzle (*Vindolanda tablets, John Snow’s 1854 cholera map, Richard III’s skeleton, a 1901 Dundee census sheet*) and reasons outward to historical conclusions.
5. **Interpretations Clash Arc** (*Why do historians disagree about X?*) — Contrasts *The Traditional View* and *The Modern View* across blocks, tracing how different evidence bases and eras produced opposite verdicts.

---

## 4. Six Mix-and-Match Block Modes

Inside any 5-block lesson, shift camera angle naturally so consecutive blocks don’t feel like carbon copies. (Never treat this as a forced checklist — pick the 3–5 modes that serve the history.)

* **Wide-Angle Lens:** Sets a map, realm, demographic picture, or structural balance of power (*"Roughly two million people lived in Anglo-Saxon society…"*, *"Around 9.5 million Jewish people lived across Europe…"*).
* **Human Close-Up:** Anchors a big structural force in **one real, historically attested person or day** (*Gandhi scooping salt at Dandi, Richard Stern standing in his Cologne doorway wearing his Iron Cross, enslaved teenager Robert Hemings serving Thomas Jefferson in July 1776*).
* **Mechanism / How-It-Worked:** Plain-English causal explanation of a system, invention, law, or strategy (*Henry Cort’s puddling furnace, the Schlieffen Plan, European property law behind terra nullius*).
* **Dual-Perspective Clash:** Shows two sides reading the exact same event through opposing worldviews (*Gweagal shore protocol vs. Cook’s musket fire; Catholic vs. Protestant readings of Elizabeth’s Middle Way*).
* **Evidence Spotlight:** Builds the block directly out of a verified primary quote, artefact, map, or dig (*Tupaia’s Pacific chart, Domesday entries, Bosworth battlefield finds*).
* **Zoom-Out Reckoning (Block 5):** Steps back cleanly in 1–2 closing sentences via a *full-circle echo*, *human aftermath*, *forward hinge to the next enquiry*, or *unresolved tension* — **never** a pre-chewed *"Historians argue…"* cliché.

---

## 5. Six Natural Opening Moves & Hard Bans

### Rotate Six Historian-Grade Openers
Avoid both `In [Year]… In [Year]…` monotony **and** synthetic sensory filler by rotating:
1. **A real person acting:** *"Queen Elizabeth I signed a royal charter on New Year’s Eve in 1600 for 218 London merchants."*
2. **A sharp paradox or contrast:** *"Outlawing British slave ships in 1807 freed not one worker in Jamaica, Barbados, or Guiana."*
3. **A verified short primary quote:** *"‘The black must be discharged,’ ruled Judge Lord Mansfield inside a packed London courtroom in 1772."*
4. **A concrete historical dilemma or pressure:** *"By 1527, Henry VIII faced an urgent royal succession crisis."*
5. **A clean time/place anchor:** *"In August 1768, Royal Navy officer Lieutenant James Cook sailed from Plymouth aboard HMS Endeavour."*
6. **A punchy thematic claim** *(proved immediately in Sentence 2)*: *"Winning a Supreme Court vote in Washington could not shield Black children in Mississippi."*

### Four Hard Craft Bans
1. **ZERO Synthetic Sensory Stage-Dressing (`Cite-or-Silence`):** Never invent unattested wax seals, oak chests, river mist, snapping sails, wooden hulls splashing, or scratching pens just to fake a "concrete scene". Every sensory detail MUST be historically attested AND carry historical meaning.
2. **ZERO Inverted / Backtrack Reveals:** Never spoil a secret or climax in Sentence 1 and then rewind in Sentence 2 with *"Outwardly,"*, *"Publicly,"*, *"Officially,"*, or *"On paper,"*. Establish the public cover or baseline *first*, then turn cleanly on the twist.
3. **ZERO 2nd-Person / Imperative / Assessment-Rubric Leaks (KS3–KS5):** Ban `"Step through…"`, `"Follow…"`, `"Forget memorising…"`, `"Ask two people…"`, `"Look at the map…"`, `"Across thirty timed minutes, you will explain…"`, and present-tense drift inside past-tense narrative blocks.
4. **ZERO Cosmetic FK-Gaming Shorthand:** Never deform clear historical phrasing (*astronomical observations*, *the British government*) into awkward pseudo-simple clichés (*"sky readings"*, *"hidden pages"*, *"London told him"*) just to shave `0.2` off a Flesch-Kincaid score.

---

## 6. Key-Stage Voice Maturation & 3-Layer Division of Labour

### Let the Voice Grow Up With the Pupil
* **KS1 / KS2:** Warm, concrete storyteller; plain everyday verbs; vivid real human scenes; zero adult abstraction.
* **KS3:** Energetic narrative historian (Counsell / BBC Radio 4 *Making History* register) — crisp plain English, real human particulars, strong story momentum, zero baby-talk and zero academic jargon.
* **GCSE / IGCSE / OCR:** Authoritative analytical narrator — verbatim exam-spec phrasing woven invisibly into fluid prose, sharp causal precision, and at least one concrete human anchor per lesson so revision never collapses into bullet soup.

### Stop Over-Stuffing Narrative Blocks (Use All 3 Layers!)
When a block feels cramped at 90–110 words, check whether it is doing another layer’s job:
* **Prologue:** holds the panoramic era frame and long-durée context.
* **Narrative Block (Layer 1):** tells one crystal-clear, causally linked story holding **2–4 well-anchored facts** that directly answer its Stage Question and set up downstream stages/sources.
* **Glossary / Inline Tooltips:** define Tier-3 vocabulary cleanly (zero mid-sentence `—dictionary gloss—` speed bumps).
* **Sources A–E (Layer 3):** carry verbatim extracts, eyewitness voices, and granular micro-evidence.

---

## 7. Mandatory 4-Point Pre-Lock Check (Before Saving or Running Paid TTS)

Before locking ANY new or edited narrative block, run all four checks in order:

1. **Cold-Reader First-Mention Audit:** Pretend you are a 12-year-old (or 14-year-old at GCSE) who has never heard of this topic. Does every new person (*Royal Navy officer Lieutenant James Cook*, *botanist Joseph Banks*), institution (*Britain’s scientific Royal Society*, *the Royal Navy’s Admiralty*), and place (*the Pacific island of Tahiti*) carry a 2–4 word plain-English anchor on first mention?
2. **Fact, Date & Agency Verification:** Verify every **date-to-event link** (*sailed from Plymouth Aug 1768* vs *observed Venus at Tahiti June 1769*), **actor-to-action link** (*Royal Society petitioned the Navy* vs *Banks funded his own team*), **number/superlative** (*HMS Dreadnought: 131 days to launch vs 366 days to trials*), and **multi-stage payoff** (if Stage 4 tests a broken rule, Stage 1 MUST plant that rule!).
3. **Read-Aloud Ear Test:** Read the block out loud in one breath. Cut repeated city metonymy (*"London’s Royal Society… London told him"*), repeated adjectives (*"Warm evening oil lamps… warm baths"*), and stiff adverbs (*"Outwardly"*).
4. **Automated Pre-Audio Gates:**
   ```powershell
   node scripts/audit_narrative_craft.cjs <unit_id> --strict
   node scripts/audit_readability.cjs <unit_id> --strict --language-strict
   node scripts/audit_narrative_question_answerability.cjs <unit_id> --strict
   ```
   *(If updating an existing unit, follow the `AGENTS.md` §4.2 Co-Adaptation Rule: update `.text` & `.content`, `prose_hash`, Spotlight, Visual Story Sheet, and run `sync_unit.cjs <unit_id>`.)*

---

## 8. Real Bad → Good Craft Gallery (From HistoryStep)

| Failure Mode | ❌ Bad (Real HistoryStep Draft) | ✅ Good (Craft Standard) |
| :--- | :--- | :--- |
| **Inverted reveal + unintroduced actors + timeline/fact compression** | *"Red wax sealed the Admiralty’s secret orders inside James Cook’s oak sea-chest. Outwardly, London’s Royal Society sent Joseph Banks aboard HMS Endeavour to Tahiti in August 1768. There, crews watched the rare transit of Venus… London told him to claim new lands for King George III before rival French ships reached the Pacific."* (`australia L1.B1`, 75w) | *"In August 1768, Royal Navy officer **Lieutenant James Cook** sailed from Plymouth aboard **HMS Endeavour**. Publicly, Britain’s scientific Royal Society backed the voyage to the Pacific island of Tahiti. There, Cook, botanist **Joseph Banks**, and astronomers observed the rare 1769 transit of Venus across the Sun. // Yet Cook also carried secret **Admiralty orders** from the Royal Navy’s leaders. Once the astronomy ended, he had to sail south to find the rumoured continent, **Terra Australis**. He was ordered to claim lands for **King George III** before rival France, but only with local consent if people lived there."* (98w) |
| **Factual compression slip + synthetic opener** | *"Night shift sparks flew beneath floodlights at Portsmouth Dockyard for 366 straight days until Admiral Sir John Fisher launched HMS Dreadnought in February 1906."* (`great_war L3.B3` — wrong: 131 days to launch, 366 days to sea trials!) | *"In October 1905, Admiral Sir John Fisher pushed Portsmouth Dockyard to build **HMS Dreadnought** at record speed, launching her in February 1906 and sending her to sea trials within a year and a day."* |
| **Exam rubric leaked into Layer 1 prose** | *"Across thirty timed minutes, you will explain why general war broke out in August 1914. Top answers build three developed PEEL paragraphs… Watch the clock steadily from line one."* (`great_war L6.B1`) | Pure historical synthesis prose weighing the 1914 causes; move all timing/PEEL coaching exclusively into `tasks[]` and `teacher_notes`. |
| **2nd-person imperative + present-tense shift** | *"Follow that highland gold east and you reach coral-stone towers beside the Indian Ocean."* (`medieval_world_connected L6.B2`) | *"Inland gold travelled east down trade routes to coral-stone ports beside the Indian Ocean."* |
| **Earned Human Particular (Gold Standard)** | *(Contrast with invented wax/mist)* | *"On Dandi beach in April 1930, **Mahatma Gandhi** bent to scoop sea salt from the mud. That bold act broke the British salt tax and sparked mass non-violent protest across India."* (`second_british_empire L6.B1`, 86w) |
