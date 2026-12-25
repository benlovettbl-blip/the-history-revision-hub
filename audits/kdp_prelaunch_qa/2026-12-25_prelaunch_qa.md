# KDP Pre-Launch Quality & Website Audit — 25 December 2026 (Test Run)

> **Automation:** `KDP Weekly Pre-Launch Quality & App Audit` (`kdp-weekly-prelaunch-qa`) — **Test Run / Baseline Audit**  
> **Scope:** **Wave 1** — Week 1 (`Sun 27 Dec 2026`), Week 2 (`Sun 3 Jan 2027`), and Week 3 (`Sun 10 Jan 2027`: **AQA 2027 Spanish Armada & Battle of Hastings**).  
> **Mode:** **100% Read-Only** — zero Studio prose edited, zero paid books compiled, zero pushes to `origin main`.

---

## 1. Executive Go / No-Go Matrix

| Window | Title / Slot | Status | Headline Finding |
| :--- | :--- | :---: | :--- |
| **Wk 1 · Sun 27 Dec 2026** | **Edx P2/B4 Early Elizabethan (`eee`)** — PB + Kindle + A+ | **GREEN** | `96p` PB (`FOR EDEXCEL`), `0.87 MB` Wide EPUB3 (`120/120` Q↔A, `12` audio links), both A+ packs, `0` exam/rights errors, `0` image issues. |
| **Wk 1 · Sun 27 Dec 2026** | **Edx P2/P4 Cold War (`gcse_cold_war`)** — PB + Kindle + A+ | **AMBER** | `0.65 MB` Wide EPUB3 + both A+ packs + all gates `PASS`. **Check before upload:** `G:\My Drive\HistoryStep Exports\kdp\gcse_cold_war\` now contains a **`92p` pair** (`Interior-92p.pdf` + `Cover-92p.pdf`, `25 Dec 12:22`, verified `numpages: 92`, matching Listing Sheet) replacing our earlier `96p` build — confirm you intended the `92p` rebuild and upload the matching `92p` pair together! |
| **Wk 2 · Sun 3 Jan 2027** | **Edx P2/P5 Conflict in Middle East (`cme_new`)** — PB + Kindle | **AMBER** | `96p` PB PDF + Cover (`25 Dec 00:45`) pass all gates (`0` errors). **Needs:** (1) refresh `a_plus` pack (dated `24 Dec 21:36`) with `For Edexcel` alt-text; (2) wire `cme_new` into `generate_kdp_ebook.mjs` & `generate_kdp_ebook_aplus_pack.mjs` for Kindle launch. |
| **Wk 2 · Sun 3 Jan 2027** | **Edx P1/10 Crime & Punishment (`crime_punishment`)** — PB + Kindle | **RED** | Data exists (`21` rapid recaps + card backs + `mock_review_index` + spec JSON `paper1_10_crime_punishment.json`), **not yet built**. Needs Step-0 Stem Sign-Off, PD/CC0 cover pick (watch **`50` `CC BY-SA` images** in `master_rights_database.json`; `0` NC), and `scripts/lib/kdp_book_crime.mjs`. |
| **Wk 3 · Sun 10 Jan 2027** | **AQA 2027 Spanish Armada** — 16m Masterclass + App/Site | **AMBER** | **Strong web app & rights base:** `9/9` Studio MP3s on R2, `8p` PDF pack on R2, **all `7` paintings/prints are `CC0` / `PD` (`0` `CC BY-SA` blockers!)**. Needs 2 `.webp` chart paths registered in `master_rights_database.json`, minor `src/aqa_historic_environment.js` zoom bug fix, and `generate_kdp_aqa_site_book.mjs`. |
| **Wk 3 · Sun 10 Jan 2027** | **AQA 2027 Battle of Hastings** — 16m Masterclass + App/Site | **RED** | **4 real blockers found before paid KDP print:** **`3` `CC BY-SA` images**, **`3` unregistered map/chart paths**, **internal `190` vs `250` miles contradiction**, **0 coaching `feedback` on all 10 wrong Inspector Mission options**, and **thin `essay_sandbox.statements[2]` (`4` cards, `0` explanations)**. *(Audio `10/10` + `8p` PDF pack are synced on R2!)* |

---

## 2. Deep Audit Findings — Exact Paths, Keys & Lines

### A. AQA 2027 Battle of Hastings (`public/data/aqa_historic_environments/aqa_he_norman_2027_battle_of_hastings.json`)
- **Automated Gate Results:**
  - `node scripts/verify_images.cjs --unit=aqa_norman_england`: **PASS (`0` issues)**
  - `node scripts/audit_aqa_norman_england_gates.cjs`: **EXIT 1** — Stages/workbooks/HE JSONs/images/sanitization ALL PASS (`65/65` stages, `60/60` workbook Qs, `3/3` HE JSONs, `20,463` sanitization files `0` issues), **but 1 banned Tier-2 word caught:** `"fiscal"` in `public/units/aqa_norman_england/aqa_norman_england_mock_1_markscheme.html` (per `audit_aqa_norman_england_gates.cjs:178`).
  - `node scripts/audit_all_workbook_app_questions.cjs`: **PASS (`970/970` across `138` workbooks / `77` units)**
  - **R2 Sync Status:** **`10/10` Studio MP3s confirmed in `data/r2_audio_sync_manifest.json`** (`0` missing). **`aqa_he_norman_2027_battle_of_hastings_pack.pdf` confirmed in `data/r2_pdfs_sync_manifest.json`**.
- **Commercial Rights Blockers (Must Fix Before Paid KDP Book):**
  1. `l02_pevensey_castle.jpg` (`/images/aqa_norman_england/l02_pevensey_castle.jpg`, `phase_1.hotspots[0].closeupImage`) — **`CC BY-SA 3.0`** → **BLOCKED** for paid KDP/Kindle. Swap to `PD` / `CC0` / `CC BY` (non-SA).
  2. `l02_stamford_bridge_derwent.jpg` (`/images/aqa_norman_england/l02_stamford_bridge_derwent.jpg`, `phase_1.hotspots[1].closeupImage`) — **`CC BY-SA 2.0`** → **BLOCKED**. Swap to `PD` / `CC0` / `CC BY`.
  3. `he_2027_battle_abbey_senlac_ridge.jpg` (`/images/aqa_norman_england/he_2027_battle_abbey_senlac_ridge.jpg`, `phase_3.hotspots[1].closeupImage` **AND** `data/aqa_norman_england.json` Lesson 13 `Src 1`) — **`CC BY-SA 4.0`** → **BLOCKED**. Swap to `PD` / `CC0` / `CC BY`.
  4. **Unregistered asset paths in `scripts/master_rights_database.json`:**
     - `/images/aqa_norman_england/hastings_phase1_landing_march.webp` (`phase_1.hotspots[2].closeupImage`)
     - `/images/aqa_norman_england/hastings_phase2_senlac_shieldwall.svg` (`phase_2.imageUrl` & `hotspots[1].closeupImage`)
     - `/images/aqa_norman_england/hastings_phase3_feigned_retreat_victory.webp` (`phase_3.hotspots[2].closeupImage`)
- **Factual / Internal Consistency Bug:**
  - **Stamford Bridge ↔ Hastings distance flips between `190 miles` and `250 miles`:**
    - `phase_1.summary`, `masterAudioGuide.script`, and `tourGuideFixes[1]` say **`"roughly 250 miles south"`**.
    - `phase_1.hotspots[1]` (`stamford_march.physicalFeature` & `guideScript`), `essay_sandbox.statements[0].cards[2]`, `essay_sandbox.statements[2].cards[0]`, and `keyEventsStrip[1]` say **`"190 miles"`** (note: London ↔ York/Stamford Bridge is ~190–200 miles; Stamford Bridge → Battle/Hastings is ~245–250 miles). Standardise written prose cleanly (note: editing `masterAudioGuide.script` or `stamford_march.guideScript` requires checking whether delta TTS is wanted — keep audio untouched unless approved!).
- **Pedagogical & Content Polish Gaps (Compared With Armada 2027):**
  - **Inspector Missions (`inspector_missions[0..4]`):** All `10` wrong options lack `feedback` strings (zero `"Tour-Guide Trap!"` coaching) and use implausible distractors (e.g. `"peaceful monastery"`, `"Viking longships sail straight up onto the ridge"`, `"abandoned Christianity"`). Upgrade to realistic Level 1–2 descriptive distractors + crisp `feedback`.
  - **Essay Sandbox (`essay_sandbox.statements[2]`):** Contains only **`4` cards** (vs `6` in Armada) and **`0` `explanation` fields** on those cards.

### B. AQA 2027 Spanish Armada (`public/data/aqa_historic_environments/aqa_he_elizabeth_2027_spanish_armada.json`)
- **Automated Gate Results:**
  - `node scripts/verify_images.cjs --unit=aqa_elizabethan_england`: **PASS (`0` issues)**
  - `node scripts/audit_aqa_elizabethan_england_gates.cjs`: **PASS (`65/65` stages, `60/60` workbook Qs, `3/3` HE JSONs, `20,463` sanitization files `0` issues)**
  - **R2 Sync Status:** **`9/9` Studio MP3s confirmed in `data/r2_audio_sync_manifest.json`** (`0` missing). **`aqa_he_elizabeth_2027_spanish_armada_pack.pdf` confirmed in `data/r2_pdfs_sync_manifest.json`**.
- **Commercial Rights Status:**
  - **All `7` paintings/prints PASS (`0` `CC BY-SA` blockers!):** Rijksmuseum `CC0 1.0`, Met Open Access `CC0 1.0`, and `Public Domain`!
  - **2 Unregistered Hub cartography `.webp` paths in `scripts/master_rights_database.json`:**
    - `/images/aqa_elizabethan_england/armada_phase1_channel_crescent.webp` (`phase_1.hotspots[2].closeupImage`)
    - `/images/aqa_elizabethan_england/armada_phase3_gravelines_storm_route.webp` (`phase_3.hotspots[2].closeupImage`)
- **Minor Content Polish:** Standardise `"7 August"` (`tourGuideFixes[1]`) vs `"7–8 August"` (`phase_2` / `quickRecallChecks`). Check Lesson 13 `Src 4` (*1601 Poor Law*) — valid for AQA (`c1568–1603`), verify zero bleed into any future Edexcel export.

### C. Website / App Runtime Bug Found (`src/aqa_historic_environment.js`)
- **`studioState.manualZoom` and `studioState.autoZoom` are NEVER initialised** in `studioState` (`lines 165–205`), yet:
  - **Line 331–333:** `studioState.manualZoom !== null` evaluates `undefined !== null` → `true`, returning **`scale(undefined) translate(0%, 0%)`** on initial render!
  - **Lines 1454 & 1460:** `zoom-in` / `zoom-out` compute `undefined + 0.25` → **`NaN`** (`Math.min(2.2, NaN) = NaN`), breaking zoom buttons until `zoom-reset` is clicked!
- **Verified Clean:** PDF routing (`resolvePdfUrl`, lines `423–424`, `997–998`), `trap_vs_upgrade` rendering (`lines 963–981`), `isCorrect ?? correct` quiz scoring (`line 1566`), and `src/engine/home_renderer.js` `2027` Live Exam banner (`lines 204–248`).

### D. Week 2 Readiness (`cme_new` & `crime_punishment` — Sun 3 Jan 2027)
- **`cme_new`:**
  - `G:\My Drive\HistoryStep Exports\kdp\cme_new\` holds fresh `96p` Paperback Interior + Cover + Listing Sheet (`25 Dec 00:45`). `audit_kdp_exam_authenticity` + `audit_kdp_commercial_rights` (`PD-USGov` cover): **PASS (`0` errors)**. Zero `"Official Edexcel"` phrases in `scripts/lib/kdp_book_cme.mjs`.
  - **Action needed:** (1) Re-run `node scripts/generate_kdp_aplus_pack.mjs --unit=cme_new` (existing PNGs dated `24 Dec 21:36`); (2) Add `cme_new` to `scripts/generate_kdp_ebook.mjs` & `scripts/generate_kdp_ebook_aplus_pack.mjs` to ship Wide Kindle eBook alongside the Paperback on Sun 3 Jan.
  - Note: `master_rights_database.json` shows `47` `CC BY-SA` images across the broader unit (`0` NC) — keep future paid KDP plates strictly on `PD`/`CC0`/`CC BY`.
- **`crime_punishment`:**
  - **Ready inputs:** `data/rapid_recap/crime_punishment.json` (`21` lessons), `card_backs_crime_punishment.json`, `public/data/mock_review_index/crime_punishment.json`, `public/data/specifications/paper1_10_crime_punishment.json`, `verify_images.cjs --unit=crime_punishment` **PASS**.
  - **Watch:** `50` `CC BY-SA` images (`0` NC) in `master_rights_database.json` — pick a `PD`/`CC0`/`CC BY` cover & plate set during Step-0 Stem Sign-Off before authoring `scripts/lib/kdp_book_crime.mjs`.

### E. Week 1 Final Check (`eee` & `gcse_cold_war` — Sun 27 Dec 2026)
- Both Paperbacks, `FOR EDEXCEL` covers, Paperback A+, Wide Kindle EPUB3s (`0.87 MB` / `0.65 MB`), Kindle Covers, Kindle A+ packs, and Listing Sheets are present on `G:\My Drive\HistoryStep Exports\kdp\`.
- **Single Check Before Uploading Cold War:** Confirm the `92p` Interior/Cover pair (`25 Dec 12:22`) is intentional (verified internally consistent: `numpages: 92` matching `Cover-92p.pdf` and `KDP_UPLOAD_LISTING_SHEET.md`, both KDP gates `PASS`).

---

## 3. Prioritised Pre-Launch Fix Checklist (Awaiting Approval)

1. **[Wk 1 · Sun 27 Dec — 1 min]** Confirm `gcse_cold_war` **`92p`** Paperback pair (`Interior-92p.pdf` + `Cover-92p.pdf`) matches your intent before uploading Sunday morning.
2. **[Wk 2 · Sun 3 Jan]** Re-export `cme_new` Paperback A+ pack (`For Edexcel` alt-text) and extend `generate_kdp_ebook.mjs` + `generate_kdp_ebook_aplus_pack.mjs` to `cme_new`.
3. **[Wk 2 · Sun 3 Jan]** Complete **Step-0 Stem Sign-Off** + select `PD`/`CC0`/`CC BY` cover for **`crime_punishment`**, then build `scripts/lib/kdp_book_crime.mjs` (paperback + Kindle).
4. **[Wk 3 · App Bug Fix]** Initialise `manualZoom: null, autoZoom: false` (or `true` matching desired UX) in `src/aqa_historic_environment.js` `studioState` (`lines 165–205`) so initial map transform and zoom buttons work cleanly.
5. **[Wk 3 · AQA 2027 Rights & DB]** Register the `5` Hub `.svg`/`.webp` tactical charts (`2` Armada, `3` Hastings) in `scripts/master_rights_database.json`, and swap Hastings' `3` `CC BY-SA` photos (`l02_pevensey_castle.jpg`, `l02_stamford_bridge_derwent.jpg`, `he_2027_battle_abbey_senlac_ridge.jpg`) for `PD`/`CC0`/`CC BY` alternatives.
6. **[Wk 3 · AQA 2027 Polish]** Fix Hastings' `190` vs `250` miles inconsistency, upgrade all `10` wrong Inspector Mission options with realistic `"Tour-Guide Trap"` distractors + `feedback`, expand `essay_sandbox.statements[2]` from `4` bare cards to `6` explained cards before compiling `generate_kdp_aqa_site_book.mjs`, and remove banned Tier-2 word `"fiscal"` from `public/units/aqa_norman_england/aqa_norman_england_mock_1_markscheme.html`.

---

## 4. Resolved Later on 25 Dec 2026

- **✅ Item 2 (`cme_new` Week 2):** Re-exported `96p` Paperback (`FOR EDEXCEL`), Paperback A+, **Wide Kindle EPUB3 (`0.63 MB`)**, and Kindle A+ pack (`0` errors, `0` gaps `> 14 mm`).
- **✅ Item 3 (`crime_punishment` Step-0):** Eyes-First verified 3 100% PD plates (Doré 1872 cover, Herkomer 1872 & ILN 1888 Whitechapel Source A plates); **1-Screen Step-0 Sign-Off Table** delivered awaiting approval before authoring `kdp_book_crime.mjs`.
- **✅ Item 4 (`src/aqa_historic_environment.js`):** Initialised `manualZoom: null, autoZoom: false` in `studioState`.
- **✅ Item 5 (AQA 2027 Rights & DB):** Registered all `5` Hub `.svg`/`.webp` tactical charts + downloaded/verified `he_2027_battle_abbey_pd.jpg` (1865 *Freya* engraving, PD) and swapped all `3` Hastings `CC BY-SA` photos to PD (`0/22` blocked or unregistered images across Armada + Hastings!).
- **✅ Item 6 (AQA 2027 Polish):** Standardised Hastings' `190` miles north / `250` miles south phrasing (`$0.00` TTS — zero `guideScript` edits), upgraded all `10` wrong Inspector Mission distractors with realistic `"Tour-Guide Trap"` `feedback`, expanded `essay_sandbox.statements[2]` to `6` explained cards, standardised Armada `"7–8 August"`, and cleared `"fiscal"` → `"financial"` in `aqa_norman_england_mock_1_markscheme.html`.
- **⚠️ Pre-existing item surfaced by Norman Gate 11 (left untouched):** `data/aqa_norman_england.json` (`1,379,629` bytes) and `public/data/units/aqa_norman_england.json` (`1,246,602` bytes) differ (e.g. `homepage_background` and `aqa_norman_mastery_full` entry) — review before running `sync_unit.cjs aqa_norman_england`.
