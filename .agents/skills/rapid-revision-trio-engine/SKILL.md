---
name: rapid-revision-trio-engine
description: Canonical publishing standard, Paper 1/2/3 lens matrix, anti-boilerplate validator, 1-to-1 card-back schema, pilot-first KT-wave workflow, and 7-file wiring checklist for rolling out the HistoryStep 1-Min Revision Trio (Interactive 1-Min Recaps + Revision Pack PDF + Double-Sided A5 Revision Cards PDF + Local Vertical Shorts) across GCSE units. Activate whenever authoring, auditing, or upgrading 1-Min Recaps, Revision Packs, or A5 Revision Cards.
---

# 1-Min Revision Trio Engine (`rapid-revision-trio-engine`)

> **Single Source of Truth:** Every GCSE unit ships **4 linked outputs** from `data/rapid_recap/<unitId>.json` plus its 1-to-1 print card-back sidecar `data/rapid_recap/card_backs_<unitId>.json`. Never drift into generic summaries or boilerplate prose.

---

## 1. Architecture & Output Split

| Output | Compiler / Engine | Output Path | Purpose |
|---|---|---|---|
| **1. Interactive 1-Min Recap Player** | `scripts/build_rapid_maps.mjs` → `src/rapid_map_player.js` | `public/audio/rapid_recap/<unitId>/rapid_map_<id>.mp3` + `public/data/rapid_recap/<unitId>.json` | Warm Cream projector/revision player (`#F4EFE6`/`#FAF7F0`, `#0C2340` ink) with Slate Dark toggle, **Book-First v2** 2-voice Studio British audio (Orus `1.00×` Pass 1 Facts, Kore `1.00×` Pass 2 Verdict + Beat 8 `Or argue:`, zero music, zero harsh sine ticks or mid-sentence pops, single warm low-passed transition chord in the `0.80s` pre-Verdict breath, `0.08s` Bluetooth lead-in, `0.50s`/`0.42s`/`0.80s`/`0.38s`/`0.50s`/`0.75s` study pauses, `-42 dB` RMS trim, local `faster-whisper` alignment), `Hide & Blurt` (`Cued` + `Full Blank` + `Pause & Recall` coach), `?recap=<id>` QR deep-links, and tappable `Going Deeper` popovers. |
| **2. 1-Min Revision Pack PDF** | `scripts/generate_rapid_revision_pack.mjs` | `public/pdfs/<unitId>_1min_revision_pack.pdf` | Board-neutral saddle-stitch A3/A4 pupil booklet with `KEY FACTS`, `WHY IT MATTERED` (3 × `8.5mm` lines), `MY VERDICT`, `GOING DEEPER — PICK 2 TO UNPACK`, per-sheet `1-MIN AUDIO` QR, and white-label `The History Department` branding. |
| **3. Double-Sided A5 Revision Cards PDF** | `scripts/generate_rapid_revision_cards.mjs` | `public/pdfs/<unitId>_1min_revision_cards.pdf` | Duplex 2-up A5 Landscape on A4 Portrait (Flip on Long Edge, 1 straight horizontal cut). **Front:** monochrome 3-vertical-column flashcard with centred, evenly spaced bullet-free core points (`9.2pt` bold) + `OR ARGUE:` prefix stripped. **Back:** v2 coloured 3-column sub-cards (navy/slate header, `#047857` emerald winning column, equal-height white sub-cards, bolded anchor facts, amber/emerald `→` takeaway strips) fed **1-to-1** by the sidecar JSON. |
| **4. Local Vertical Shorts (`1080×1920`)** | `scripts/build_rapid_maps.mjs` | `exports/youtube/<unitId>/RAPID_MAP_<id>/SHORT_RAPID_MAP_<unitId>_<id>.mp4` | Keep locally unless the user explicitly asks to upload to YouTube or Metricool. |

**Web vs Print Back Separation (Locked Rule):**
- Keep `Going Deeper` (`nodes[c].boost` + `nodes[c].boostDetails`) live in the **Interactive Web Player** and **Revision Pack**.
- Keep **A5 Card Backs** strictly **1-to-1** with each Front point via `data/rapid_recap/card_backs_<unitId>.json` (never overwrite `boostDetails` when editing print card backs).

---

## 2. Hard Neutrality, Language & Anti-Boilerplate Laws

1. **Commercial & School Neutrality:** Use `HistoryStep` (`historystep.co.uk` / `media.historystep.co.uk`) and `"The History Department"` only. Zero school identifiers, zero third-party educator brand names.
2. **Board-Neutral Spoken & Printed Copy:** Keep exam boards strictly inside top-level `boards: [...]` metadata. **NEVER** mention `Edexcel`, `AQA`, `OCR`, `iGCSE`, `Paper 1`, `Paper 2`, `Paper 3`, `4-mark`, `8-mark`, `12-mark`, `16-mark`, paragraph counts, `"Pass 1"`, `"Pass 2"`, or `"Chip:"` inside spoken scripts, on-screen cards, Revision Packs, or A5 Cards.
3. **British English Only:** Enforce UK spelling (`-ise`, `-our`, `programme`, `centre`, `defence`, `sterilised`, `recognised`, `organised`). Standard UK `honorary` is permitted.
4. **Zero Boilerplate Ban:** Reject vague filler phrases in both `boostDetails` and `card_backs`:
   - *Banned:* `played a key/crucial/major/vital role`, `this was important because`, `changed society forever`, `had a huge impact`, `was very important`, `in conclusion`, `overall this shows`, `helped to change history`.
   - Every `detail` and `link` MUST name concrete historical people, dates, laws, institutions, figures, or causal mechanisms grounded verbatim in `data/<unitId>.json` and the unit's specification JSON.
5. **TTS Number, Proper-Noun, Diacritic & Cover-Wrap Safety:** Test **natural British Chirp 3 pronunciation on pilots first** before adding overrides in `applyTtsPronunciations()` inside `scripts/build_rapid_maps.mjs` (never mutate displayed card text solely for TTS, and never use 2-letter `Ee-`/`-ee`/`-ih-`/`Ca-` phonetic splits — e.g. `kotch-ih-neel` broke while `cotch-in-eel` worked cleanly). Add overrides only for confirmed mispronunciations (e.g. `"Resolution 242"` → `"Resolution two four two"`, `"Gravelines"` → `"Grav-leen"`, `"CROATOAN"` → `"Croatoan"`, `"Secotan"` → `"Sek-o-tan"`, `"Tordesillas"` → `"Tor-de-see-yas"`, `"La Noche Triste"` → `"La Noh-chay Trees-tay"`, `"mit’a"` → `"mee-tah"`, `"Tumbes"` → `"Toom-bez"`, `"cochineal"` → `"cotch-in-eel"`, plus verified Paper 1 overrides). Keep authentic accents in prose/recaps — `scripts/audit_gcse_spec_word_lock.cjs` applies NFD diacritic folding (`Cortés` ↔ `Cortes`). On 3-column cover `ktNames`, insert a word joiner `\u2060` after en-dashes (`1569–\u206088`) so 2-digit closing years never orphan onto a new line.

---

## 3. Paper-Specific Pedagogical Lens Matrix

Keep every card board-neutral while matching the thinking pupils actually need on that paper:

| Paper / Study Type | Units | Approved `lens` Values | Footer Prefixes (`normal` / `winner`) | Pedagogical Focus |
|---|---|---|---|---|
| **Paper 3 — Modern Depth** | Weimar, USA | `causation`, `change_continuity` | `Role →` / `★ Decisive →` | Weigh competing causes & evaluate depth of change / strength vs limits. |
| **Paper 2 — Period Study** | Middle East, Superpower, American West | `narrative`, `consequence`, `importance` | `Link →` / `★ Turning Point →` · `Impact →` / `★ Key Impact →` · `Shift →` / `★ Biggest Shift →` | Sequence turning points, separate short/long consequences, weigh significance. |
| **Paper 2 — British Depth** | Early Elizabethan England | `causation`, `change_continuity`, `importance` | Match lens above | **Reserve `change_continuity` strictly for topics where mocks or the spec explicitly test extent of change** (e.g. education/leisure, changing attitudes & policies towards the poor). Default political, religious-settlement, and crisis topics to `causation` so every card serves 2×2m Features (9 chips + backs), 12m `Explain why` (3 columns + `WHY IT MATTERED`), and 16m `How far do you agree?` (`VERDICT` + `OR ARGUE:`). |
| **Paper 1B — Thematic Study** (`c1250–present`) | Medicine KT 1–4 | `change_continuity` (`CHANGE VS CONTINUITY + VERDICT`), `causation` (`3 FACTORS + VERDICT`) | `Change →` / `★ Biggest Shift →` (change win) or `★ Continuity →` / `★ Main Continuity` (continuity win) · `Role →` / `★ Decisive →` | Contrast genuine breakthroughs against stubborn limits/continuity; anchor factors in *Individuals & Institutions*, *Science & Technology*, and *Attitudes in Society*. Weave cross-period epidemic/era comparisons (*Black Death 1348 → Great Plague 1665 → Cholera 1854*) into `→` links and `counter` lines. |
| **Paper 1A — Historic Environment** (`1914–18`) | Medicine KT 5 Western Front | `features` (`3 KEY FEATURES + BIGGEST CHALLENGE` or `3 BREAKTHROUGHS + BIGGEST IMPACT`) | `Feature →` / `★ Biggest Challenge →` (or `Impact →` / `★ Key Impact →`) | **Do NOT force artificial essay causation.** Prioritise exact trench/medical features, own knowledge for source utility, and exact national/local source types (*RAMC War Diaries*, *Admission & Discharge Registers*, *CCS records*, *The Lancet / BMJ*, *personal diaries*). Include **1 dedicated `KT 5.7` Sources & Follow-Up Enquiries card** so Section A Topic 2 reaches 100% verbatim spec coverage cleanly. |

---

## 4. Exact Data Schemas & Budgets

### A. Main Recap Dataset — `data/rapid_recap/<unitId>.json`

```json
{
  "schemaVersion": "v3-rapid-map-2pass",
  "unitId": "weimar_nazi_germany",
  "unitTitle": "Weimar & Nazi Germany, 1918–39",
  "boards": ["Edexcel 1HI0 Paper 3 (31)", "AQA 8145 Paper 1A/B", "OCR", "iGCSE"],
  "designNotes": "Board-agnostic 1-Min Recaps...",
  "lessons": [
    {
      "id": "lesson_1_1",
      "lessonId": "lesson_1_1",
      "kt": "KT 1.1a",
      "title": "The Origins of the Republic, 1918–1919",
      "lens": "causation",
      "lensLabel": "3 CAUSES + VERDICT",
      "hookQuestion": "Why Was Weimar Weak From Birth?",
      "hookSpoken": "Why was the Weimar Republic weak from birth?",
      "nodes": [
        {
          "tag": "NOVEMBER 1918",
          "headline": "Defeat & 'November Criminals'",
          "chips": ["Kaiser abdicated", "11 Nov 1918 Armistice", "Stab-in-the-back myth"],
          "color": "#38BDF8",
          "spoken": "First, defeat and the November 1918 Armistice branded Weimar's leaders as traitors before they began.",
          "judgementLine": "Poisoned public trust from day one",
          "judgementSpoken": "Defeat tainted Weimar's leaders as traitors from the very first day.",
          "boost": ["Ebert–Groener Pact (1918)", "Dolchstoss (stab-in-back)", "Ebert named President"],
          "boostDetails": [
            {
              "title": "Ebert–Groener Pact (10 November 1918)",
              "detail": "On 10 November 1918, Socialist Chancellor Friedrich Ebert made a secret phone deal with General Wilhelm Groener of the Imperial Army...",
              "link": "This saved the Republic from immediate revolution, yet left anti-democratic generals holding real power."
            }
          ]
        }
      ],
      "judgement": {
        "badge": "VERDICT • KEY FACTOR",
        "winningNodeIndex": 0,
        "headline": "Defeat Poisoned Legitimacy First",
        "sub": "Flawed rules weakened Weimar — defeat tainted it",
        "introSpoken": "Verdict: defeat poisoned legitimacy first — here's why.",
        "counter": "Proportional Representation broke coalitions first, leaving Article 48 as the backup."
      }
    }
  ]
}
```

**Hard Quantitative Caps (enforced by `scripts/audit_rapid_recap_quality.mjs`):**
- `schemaVersion`: `"v3-rapid-map-2pass"` or `"v4-rapid-map-2pass"`.
- `hookQuestion`: `<= 52` chars.
- `nodes`: exact length `3` (colors `#38BDF8`, `#F59E0B`, `#FB7185`).
- `chips`: exact length `3`, each `<= 24` chars (bread-and-butter AO1 anchor facts).
- `judgementLine`: `<= 48` chars.
- `boost`: exact length `3` (when present), each `<= 28` chars.
- `boostDetails`: exact length `3` (when present), each `{ title, detail, link }` non-empty. **`Going Deeper` unpacks the main GCSE points plainly** for Grades 5–9: calm, student-writable English (`12–16` words/sentence avg, **hard cap `<= 22` words/sentence**), zero A-Level/journalist jargon or anachronisms, and **strict 1-to-1 alignment** between `boost[k]` and `boostDetails[k]` (all enforced by `scripts/audit_rapid_recap_quality.mjs`).
- `judgement.winningNodeIndex`: integer `0..2`.
- `judgement.counter`: MUST NOT begin with `"Or argue:"` (the UI/print layer supplies the prefix, and `build_rapid_maps.mjs` automatically voices it as **Beat 8 `b8_counter`**).
- **Book-First v2 Spoken Script Standard (Mandatory for all new & upgraded units):**
  - **Pass 1 (`nodes[i].spoken`):** Target **`22–28` words/pillar** in natural British teacher English (never 40+ word syllabus-bullet dumps) echoing **`>= 90%`** of that pillar's 3 printed `chips` aloud so audio-only listeners hear every core anchor fact on the printed Left Page.
  - **Pass 2 Intro (`judgement.introSpoken`):** Standardise to **`"Verdict: [Headline]. Let's weigh all three."`** (never `"— here's why"` when Beat 5 starts on Pillar 1 instead of the winning factor).
  - **Pass 2 Eyes-Closed Signposting (`nodes[i].judgementSpoken`):** Always signpost which pillar is being weighed using natural commas rather than colons so headphone/book listeners hear smooth teacher pacing — e.g. `"On point one, [anchor] ..."` / `"On point two, [anchor] ..."` — and explicitly mark the `winningNodeIndex` pillar with **`"Most decisively, point [N], ..."`**.
  - **Total Target Runtime:** **`55–68s`** at natural `1.00×` studio rate (including Beat 8 `Or argue:` and calm study pauses).
  - **Published-Book Immutability:** When upgrading audio for an already-printed Amazon KDP book, **NEVER** alter `hookQuestion`, `tag`, `headline`, `chips`, `judgementLine`, `judgement.headline/sub/counter`, or `card_backs` — edit ONLY spoken fields (`spoken`, `introSpoken`, `judgementSpoken`, and optional `*TtsSpoken` overrides).

### B. 1-to-1 Card Backs Sidecar — `data/rapid_recap/card_backs_<unitId>.json`

```json
{
  "unitId": "weimar_nazi_germany",
  "schemaVersion": "v1-card-backs-1to1",
  "lessons": {
    "lesson_1_1": [
      [
        {
          "title": "Kaiser abdicated",
          "detail": "After Berlin strikes on **9 November 1918**, Prince Max announced **Wilhelm II's abdication**. The defeated emperor fled into Dutch exile at dawn.",
          "link": "His sudden exit forced an unprepared republic to govern amid defeat."
        }
      ]
    ]
  }
}
```

**Hard 1-to-1 Card Back Caps:**
- Keys must match `lesson.id` 1-to-1 (zero missing, zero extra), `3` columns × `3` items.
- **Verbatim Title Invariant:** `item.title === lesson.nodes[c].chips[k]`.
- `detail`: target **`18–24` words** (hard gate `16–26` words, stripping `**`), containing **`1–2` balanced `**...**` bold anchor fact spans** (warn if any span `> 4` words), zero single `*`, zero HTML tags.
- `link`: target **`9–13` words** (hard gate `8–15` words), no leading `→`, no `*`, explaining why that exact point answers the card's enquiry question.
- Zero duplicate `detail` strings inside a single lesson.

---

## 5. Mandatory Pilot-First, KT-Wave Workflow

Never author 20+ lessons in one mega-pass. Follow these 5 waves in order:

### Wave 0 — Prep & 1-Lesson Pilot (Pause Only for New Boards / `> 15` Paid TTS Clips)
1. Read `data/<unitId>.json`, `public/data/specifications/<specFile>.json`, **all unit mock papers** (`public/units/<unitId>/*mock*.html`, `*notebook*.html`, `*minimock*.html` plus `exam_practice` prompts), and 1 exemplar lesson from `data/rapid_recap/weimar_nazi_germany.json` + `data/rapid_recap/card_backs_weimar_nazi_germany.json`. Ground every proposed lens in how that exact topic is actually examined.
2. Present the complete lesson & lens map (noting any gap-closer cards needed for 100% verbatim spec lock, e.g. `KT 5.7` Sources).
3. Add any new lens footer labels, 5-KT Pack/Card metadata support, and `applyTtsPronunciations()` overrides in:
   - `scripts/build_rapid_maps.mjs`
   - `src/rapid_map_player.js`
   - `scripts/generate_rapid_revision_pack.mjs`
   - `scripts/generate_rapid_revision_cards.mjs`
4. Author **1 pilot lesson per distinct lens** (including a continuity-winning `change_continuity` card if the unit has one, plus Recap + 1-to-1 Card Back), run `node scripts/audit_rapid_recap_quality.mjs --unit=<unitId>`, compile its audio (`--lesson=<pilotId> --tts=gcp_chirp3 --skip-spec-gate`), listen to the MP3 end-to-end via `read_file`, visually inspect `frame_verdict.png`, Pack Sheet PNG, and A5 Card Front + Back PNGs via `read_file`.
5. **Sign-Off Gate (`AGENTS.md` §2.1):** Pause and show pilot previews + lesson/lens map **only** for a brand-new exam board / unproven layout template or before spending `> 15` new paid Studio TTS clips. **Bypass the pause automatically** for routine fixes, card-back/PDF updates, `<= 15`-clip delta TTS patches, or approved-template repeat waves — run straight through to R2 sync, QA, and push.

### Wave 1 — Parallel KT Authoring Subagents
- Split remaining lessons into focused batches of **`5–6` lessons per Key Topic**.
- Use parallel `research` subagents grounded strictly in `data/<unitId>.json` and the spec JSON (one batch per KT for Recap + `boostDetails`, one batch per KT for 1-to-1 Card Backs).
- Merge cleanly into `data/rapid_recap/<unitId>.json` and `data/rapid_recap/card_backs_<unitId>.json`.

### Wave 1.5 — Mandatory Human-Logic & Misconception Audit (Strictly BEFORE Paid TTS!)
- Dump the compact table `Q → Spoken Q → 3 Nodes (Tag + Rendered Footer) → [Winner] → Verdict → Counter` for EVERY card in the unit.
- Manually verify:
  1. **Co-Edit Lock (`hookQuestion` ↔ `hookSpoken`):** Whenever `hookQuestion` changes, ALWAYS update `hookSpoken` in the same edit and re-render `b0_hook` so the voice never asks a different question from the heading.
  2. **Per-Node `change_continuity` Footers:** Non-winning boxes use node-aware labels (`CONTINUITY →`, `BEFORE →`, `LIMIT →`, `CHANGE →`) — never blanket `CHANGE →`.
  3. **Concrete AO1 Facts & Zero Ambiguous Shorthand:** Every chip is a concrete AO1 fact (never raw spec-verb scaffolding like `"Prevent its spread"`). Ban `Mon YY` and apostrophe 2-digit years (`Nov 17` / `Nov '95` → `(1917)` / `(Nov 1995)`), informal shorthand (`gov't`, `govt`, `uni`, `Qs`), clipped verbs (`30-sec amputate`, `Montagu brought (1721)`), verdict meta-placeholders, and `"everyday"` as an adverb.
  4. **Whole-Framework / Pair Rule & Standalone Short Test:** Never isolate a single member of a taught framework/set in a chip or spoken sentence without naming the full set (e.g., always `Areas A, B & C` rather than `Area C` alone; never drop `West Bank` from the 1967 territorial list). Because YouTube Shorts have no *Going Deeper* popover or A5 Card Back, every on-screen chip MUST either be immediately intelligible standalone (`Anti-Jewish signs hidden`, never `Signs taken down`) or explicitly unpacked in that node's `spoken` sentence, and specialist acronyms (`NYDN`, `UNEF`, `UAR`, `PFLP`, `CCS`) must be expanded in spoken audio.
  5. **Zero Subject Misconceptions & Gap-Closers:** Catch misconceptions & anachronisms (e.g., sulphonamides ≠ antibiotics; Fleming warned of *resistant germs* in 1945, not 1961 *MRSA*; Leeuwenhoek saw *animalcules*, not *germs*), and confirm gap-closer cards without a matching story in `data/<unitId>.json` set `hasQuickStory: false` (or a valid `lessonId`).

### Wave 2 — Zero-Error Automated Gates (Before Paid TTS)
```powershell
node scripts/audit_rapid_recap_quality.mjs --unit=<unitId> --require-backs; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
node scripts/audit_gcse_spec_word_lock.cjs <unitId> --strict --include-recaps
```
Both MUST exit `0` with `0` errors before spending TTS credits.

### Wave 3 — Compile + 100% Audio & Visual QA
1. Compile all audio & Shorts:
   `node scripts/build_rapid_maps.mjs --unit=<unitId> --all --tts=gcp_chirp3`
2. **Listen end-to-end to EVERY MP3** via `read_file` and inspect **EVERY `_previews/frame_verdict.png`** via `read_file` (catch any clipped syllables, mispronunciations, or overlaps). Fix faulty lessons via `applyTtsPronunciations()` and re-render only `--lesson=<id>`.
3. Compile both PDFs with previews:
   - `node scripts/generate_rapid_revision_pack.mjs --unit=<unitId> --preview=<dir>`
   - `node scripts/generate_rapid_revision_cards.mjs --unit=<unitId> --preview=<dir>`
   Confirm `pageOverflows: []`, `cardOverflows: []`, `bannedHits: []`, `strayAsteriskCount: 0`, target `fit 0`/`fit 1` (`7.6–8.0pt`).
4. Visually inspect cover, guide, Front, first Back, densest Back, and final/Bonus pages via `read_file`.

### Wave 4 — 7-File Wiring, R2 Sync, Browser QA & Scoped Push
1. **Always verify the canonical unit `slug` in `src/data/seo_routes.js`** (never guess short slugs like `spain-new-world` when the live route is `gcse-spain-new-world-1490-1555`) before generating PDFs or YouTube links.
2. **Lock 100% of audio re-renders & end-to-end listens strictly BEFORE `npm run build`** so `dist/` bundles final aligned word timings on the first clean build.
3. Register `<unitId>` across all **7 files**:
   1. `src/rapid_map_player.js` (`RAPID_MAP_UNITS`, `RAPID_MAP_COUNTS`, `RAPID_REVISION_PACK_PDFS`, `RAPID_REVISION_CARDS_PDFS`, and `getLensFooterLabels` if new lenses added)
   2. `src/data/unit_resources_catalog.js` (`rapidRevisionPack` + `rapidRevisionCards` using `PRINT_SPEC_A5_CARDS`)
   3. `src/engine/hero_launchpad.js` (check dynamic lookup vs hardcoded unit lists)
   4. `src/keyword_search.js` (verify catalog auto-indexing)
   5. `src/verified_pdf_manifest.js` (add both `/pdfs/<unitId>_1min_revision_pack.pdf` and `_cards.pdf`)
   6. `scripts/generate_rapid_revision_pack.mjs` (`UNIT_PACK_META`)
   7. `scripts/generate_rapid_revision_cards.mjs` (`UNIT_CARD_META`)
2. Sync to Cloudflare R2 & verify HTTP `200`:
   - `node scripts/sync_audio_to_r2.mjs --prefix=rapid_recap`
   - `node scripts/sync_pdfs_to_r2.mjs`
3. Rebuild frontend cleanly (`Remove-Item -Recurse -Force dist -ErrorAction SilentlyContinue; npm run build`) and run Puppeteer visual QA (Chrome `C:\Program Files\Google\Chrome\Application\chrome.exe`) across desktop (`1280×800`), mobile (`390×844`), `Hide & Blurt` (`Cued` + `Full Blank`, `maxDelta=0px`), `?recap=<id>` QR deep-link, `2-Min Story` visibility/target check on gap-closer cards (`hasQuickStory: false`), plus neighbour checks (`weimar_nazi_germany` + `ks2_ancient_egypt`).
4. Run `npm run audit:security` + `node scripts/verify_sanitization.cjs` (`0` issues).
5. **Mandatory Final Pupil Walkthrough:** Before closing any build or polish pass, inspect every card's `Q`, `Spoken Q`, `3 Box Tags & Rendered Footers`, `Winner Pill`, `Verdict`, `Counter`, and `Card Backs` as a 15-year-old revising from them.
6. **Commit ONLY your scoped files** via `git commit --only -m "..." -- <exact files>` (NEVER bare `git commit`) and push ONCE (`git push origin main`).
7. **YouTube Shorts Runway:** `scripts/sync_youtube_channel_tracker.mjs` recognises vertical 2-Pass Rapid Maps (`<= 180s` or listed in `RAPID_MAPS_UPLOAD_RECEIPT.json`) automatically as `Rapid Map Short` so the Shorts Runway stays accurate across GCSE and future 90–120s A-Level units.
