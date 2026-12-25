# HistoryStep Amazon Multi-Format Publishing & Copyright Master Plan

> **Updated:** 25 December 2026 — **Week 1 Medicine & Weimar Paperbacks + Kindle Digital Guides submitted & `In review` on KDP** (zero production web code edited; local commits only).  
> **Scope:** Full workspace audit, commercial copyright architecture, 6-slot weekly KDP product matrix, Museum & Audio-Tour publishing line, 12-week Sunday launch calendar (aligned to May/June 2027 GCSEs), UK royalty & DMCC-compliant growth strategy, and ordered technical roadmap.  
> **Artifact Copy:** [historystep_amazon_publishing_master_plan.md](file:///C:/Users/fives/.gemini/antigravity/brain/3d369f20-3ca6-48d7-924a-19abf09e3d14/historystep_amazon_publishing_master_plan.md)

> **Five High-Impact Findings Uncovered During Today's Audit (Read First)**
> 1. **Public Domain Day 2027 Is 7 Days Away (`1 Jan 2027`):** UK `life + 70` expands from ≤1955 deaths to **≤1956 deaths** (e.g., A.A. Milne, Bertolt Brecht, Walter de la Mare); US public domain expands to **1931 publications** (and 1926 sound recordings); UK Crown Copyright published photos roll to **pre-1976**. Build `audit_kdp_commercial_rights.cjs` with dynamic calendar-year rules.
> 2. **Literary Companion Copyright Traps Found On Disk:** `data/literary_companions/the_shoah.json` pairs **Richard Dimbleby's April 1945 BBC dispatch** (died **1965** → UK copyright until **2035**) with **Primo Levi's *If This Is a Man* (1947)** (died **1987** → UK copyright until **2057**); `cold_war.json` includes **Harry S. Truman's private 1945 Potsdam diary** (died **1972** → private diaries are *not* US federal works under 17 U.S.C. § 105). Both **must be blocked/rewritten** before any commercial anthology print.
> 3. **Rights DB Drift & `CC BY-SA` Exposure:** Of **9,611** flattened rights entries (`84` keys), **1,557 (`16.20%`) are `CC BY-SA`/GFDL** (conflicting with Kindle DRM and risking ShareAlike contamination on paid compilations), **54 British Museum 3D-object photos** include items mislabelled simply `"Public Domain (Ancient Roman Artefact)"`, **`223` `callsign_archive` rows** use `rights_tier` instead of `rights_status`, and **`scripts/assets/kdp/cover_gcse_cold_war_inf_1987.jpg`** is missing an exact-path entry in `scripts/master_rights_database.json`.
> 4. **KDP Select / Kindle Unlimited Exclusivity Trap:** Amazon **removed the explicit "10% sample" carve-out** from KDP Select Terms. Enrolling any eBook in KDP Select / KU when matching narrative prose sits freely on `historystep.co.uk` creates **account-suspension risk**. **Default GCSE & Museum eBooks to Wide / Non-Select (still 70% royalty on £1.77–£12.99!)** and reserve KDP Select strictly for genuinely book-only editions.
> 5. **Hidden Margin Wins (`6×9"` Hardcover & `£7.99` Cliff):** Using **`6×9"` Regular Trim** instead of `6.14×9.21"` Large Trim saves **£0.36–£0.50/copy** on 180–250p hardcovers (`£4.15 + £0.010/p` vs `£0.012/p`). On A4 `96–104p` paperbacks, raising price from `£6.99` (50% tier = **£1.35**) to **`£7.99`** (60% tier = **£2.64**) adds **+£1.29 royalty on a £1.00 price rise**.

---

## 1. Full Workspace Asset & Rights Audit (As of 25 Dec 2026)

### 1.1 Curriculum Unit Inventory (`data/*.json` — 77 Live Units, 802 Lessons)

Excluding helper/manifest JSONs and legacy empty shell `first_fleet.json` (`0` lessons), HistoryStep holds **77 live curriculum units** containing **366,648 narrative words**, **15,159 quiz questions**, **5,349 vocabulary terms**, and **3,676 Layer 3 primary source slots**:

| Stage / Exam Board | Live Units | Lessons | Narrative Words | Quiz Qs | Vocab Terms | Source Slots | Key People | Literary Comp. | Rapid Recaps (1-Min Trio) | Source Tour JSONs |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **KS1** *(Years 1–2)* | 6 | 36 | 3,969 | 216 | 74 | 72 | 36 | 0 | 0 | 0 |
| **KS2** *(Years 3–6)* | 12 | 77 | 18,539 | 1,155 | 374 | 231 | 78 | **12** (77 stories) | 0 | 12 (36) |
| **KS3** *(Years 7–9)* | 16 | 96 | 41,531 | 1,921 | 627 | 480 | 197 | **16** (96 stories) | 0 | 16 (48) |
| **Edexcel GCSE (`1HI0`)** | 17 | 267 | 138,206 | 5,347 | 1,774 | 1,335 | 367 | 0 *(6 legacy fields)* | **17 / 17** (`281` cards + backs) | 17 (51) |
| **AQA GCSE (`8145`)** | 11 | 146 | 79,621 | 2,920 | 1,136 | 730 | 215 | 0 | 0 *(queue next)* | 11 (33) |
| **Edexcel iGCSE (`4HI1`)** | 6 | 72 | 33,209 | 1,440 | 548 | 360 | 108 | 0 | 0 | 6 (18) |
| **CIE iGCSE (`0470`)** | 5 | 60 | 25,576 | 1,200 | 480 | 300 | 75 | 0 | 0 | 5 (15) |
| **OCR Ancient (`J198`)** | 4 | 48 | 25,997 | 960 | 336 | 168 | 50 | 0 | 0 | 4 (12) |
| **TOTAL (Live)** | **77** | **802** | **366,648** | **15,159** | **5,349** | **3,676** | **1,126** | **28 files (`173` stories)** | **17 / 17 Edexcel (`281`)** | **72 files (`2,361` tours)** |

> **Edexcel `1HI0` Ready-Made Publishing Advantage:** Every single one of the **17 Edexcel `1HI0` options** already has a complete `data/rapid_recap/<unitId>.json` + `card_backs_<unitId>.json` sidecar (`281` total recaps), `public/data/mock_review_index/<unitId>.json`, and **100% verbatim spec coverage** in `public/data/specifications/` (`590` spec points across 17 JSONs). That gives us an immediate **17-book A4 Blurt runway** *before* authoring a single AQA, iGCSE, or OCR recap dataset.

### 1.2 Edexcel `1HI0` Per-Unit Readiness Matrix

| Option | `unitId` | Lessons | Quiz Qs | Sources | Recaps | KDP Book Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| P1 `11` | `edexcel_medicine` | 26 | 520 | 130 | 27 | **Paperback (104p, `Y5KC96T5N0P`) & Kindle (`A28XVIZ5H9MV50`, `0.55 MB`) `IN REVIEW`** · PB + Kindle A+ Packs Ready |
| P3 `31` | `weimar_nazi_germany` | 16 | 324 | 80 | 23 | **Paperback (96p, `6DAVKY9GJGF`) & Kindle (`A1YUYM4PUTNVB8`, `0.48 MB`) `IN REVIEW`** · PB + Kindle A+ Packs Ready |
| P2 `P5` | `cme_new` | 13 | 261 | 65 | 16 | **Built — 92p** (`FOR EDEXCEL` Interior + Cover + PB & Kindle A+ + Wide EPUB3 on G: Drive) |
| P2 `P4` | `gcse_cold_war` | 12 | 240 | 60 | 12 | **Built — 92p** (`FOR EDEXCEL` Interior + Cover + PB & Kindle A+ + Wide EPUB3 on G: Drive; cover registered) |
| P2 `B4` | `eee` | 12 | 240 | 60 | 12 | **Built — 92p** (`FOR EDEXCEL` Interior + Cover + PB & Kindle A+ + Wide EPUB3 on G: Drive) |
| P1 `10` | `crime_punishment` | 20 | 400 | 100 | 21 | **Built — 98p** (`FOR EDEXCEL` Interior + Cover + PB & Kindle A+ + Wide EPUB3 on G: Drive) |
| P1 `12` | `warfare_british_society` | 22 | 440 | 110 | 23 | Ready for Step-0 Sign-Off |
| P1 `13` | `migrants_britain` | 20 | 400 | 100 | 21 | Ready for Step-0 Sign-Off |
| P2 `B1` | `anglo_saxon_norman` | 12 | 240 | 60 | 12 | Ready for Step-0 Sign-Off |
| P2 `B2` | `richard_and_john` | 12 | 240 | 60 | 12 | Ready for Step-0 Sign-Off |
| P2 `B3` | `henry_viii_ministers` | 12 | 240 | 60 | 12 | Ready for Step-0 Sign-Off |
| P2 `P1` | `spain_new_world` | 14 | 280 | 70 | 14 | Ready for Step-0 Sign-Off |
| P2 `P2` | `british_america` | 16 | 322 | 80 | 16 | Ready for Step-0 Sign-Off *(completed 24 Dec 2026)* |
| P2 `P3` | `american_west` | 12 | 240 | 60 | 12 | Ready for Step-0 Sign-Off |
| P3 `30` | `russia_soviet_union` | 16 | 320 | 80 | 16 | Ready for Step-0 Sign-Off |
| P3 `32` | `maos_china` | 16 | 320 | 80 | 16 | Ready for Step-0 Sign-Off |
| P3 `33` | `usa` | 16 | 320 | 80 | 16 | Ready for Step-0 Sign-Off |

### 1.3 Specifications, Companion Ecosystems & Built Export Assets

| Ecosystem Layer | Exact Workspace Count | Location / Key Files | Commercial Publishing Potential |
| :--- | :--- | :--- | :--- |
| **Exam Specifications** | **17** Edexcel `1HI0` (`590` pts) + **11** AQA `8145` + **6** Edexcel `4HI1` + **5** CIE `0470` + **8** OCR `J198` *(4 live)* | `public/data/specifications/`, `data/specifications/spec_unit_registry.json` | Verbatim spec-locked checklists & board-separated covers (`EDX`/`AQA`/`iGCSE`/`CIE`/`OCR`) |
| **Built KDP Books (Exports)** | **6 complete A4 books** (`92p–104p`) + **6 PB & 6 Kindle A+ packs** (`4 × 970×600` PNGs each) + Wide EPUB3s + listing sheets | `G:\My Drive\HistoryStep Exports\kdp\{edexcel_medicine,weimar_nazi_germany,cme_new,gcse_cold_war,eee,crime_punishment}\` | Waves 1 & 2 (Sun 27 Dec & Sun 3 Jan) 100% built & verified |
| **KDP Scripts & Mock Presets** | `generate_kdp_rapid_revision_book.mjs` (`345 KB`), `generate_kdp_aplus_pack.mjs`, `audit_kdp_exam_authenticity.cjs`, `4` `scripts/lib/kdp_book_*.mjs` *(+ Medicine inline)*, `data/kdp_book_mock_presets.json` | `scripts/`, `scripts/lib/`, `data/` | Mature A4 paperback engine; needs companion eBook / Hardcover / Quiz compilers |
| **Museum v2 Audio Close-Looks** | **324** curated exhibit specs (`76/76` live units = 100%, `414/414` in-lesson slots, `21` cross-board bridges) | `data/museum_v2_tours_specs.json`, `src/data/museum_v2/` | Ready-made Museum Companion books + QR Audio Close-Looks |
| **Guided Source Tours** | **2,361** tour specs across **72** unit JSONs (`770` banner intros, `926` source tours, `227` portrait audios, `116` source zooms, `71` overtures, `30` written notes, `174` archived cameos, `47` legacy cameos) | `public/data/source_tours/` | Rich spoken scripts (`20–40s`, 100% evergreen audio) for print/Kindle sidebars |
| **Step Into Historic Places** | **4** interactive places (`london_1666` KS1, `wartime_london` KS2, `ypres` KS3/GCSE, `divided_berlin` KS3/GCSE) | `public/data/step_into/`, `src/data/step_into_catalog.js` | Ideal anchor chapters for *Places in History* & Museum Audio-Tour books |
| **Masterpiece Gallery & Cinema** | **64** Gallery entries (Two-Voice audio stories) + **58** Cinema Quick Story units (`431` GCSE + `96` KS3 + `77` KS2 = `604` lessons!) | `src/data/masterpieces_data.js`, `.agents/CINEMA_V2_ROLLOUT_TRACKER.md` | High-appeal QR/clickable audio bonuses for Kindle & Hardcover editions |
| **History Escape Rooms** | **9** rooms (`ks2_must_farm_lab`, `ks2_vindolanda_lab`, `ks2_tutankhamun_lab`, `elizabeth_mary_escape`, `domesday_stubitone`, `american_west_gold_rush`, `ww2_homefront`, `quacks`, `weimar_desk`) | `src/data/escape_rooms_catalog.js` | Seed puzzles for **KS2 History Detective Activity & Escape Books** |
| **OCR Ancient Atlas Tours** | **4** campaign tours (`alexander`, `cleopatra`, `foundations_of_rome`, `persian_empire`) | `public/data/ocr_atlas_tours/` | Natural companion maps & narrative for *Treasury of Ancient Worlds* |
| **Classroom PDFs (Local `public/pdfs/`)** | **387** local PDFs (`182` workbooks, `153` textbooks, `17` 1-min packs, `17` A5 cards, `2` retrieval, `2` answer keys, `14` other; `2,550+` total on R2) | `public/pdfs/` | Existing layout/SVG heritage to adapt (never ship pupil-workbook school PDFs raw) |
| **Mock Mark Schemes & Calibration** | **43** mark schemes + `17` `mock_review_index/` JSONs + `3` calibration files (`examiner_memory_bank.json`, `past_paper_recency_ledger.json`) | `data/mock_mark_schemes/`, `data/calibration/` | Foundation for **GCSE Unseen Mock Practice Books** (`4–5` full papers) |
| **Agent Publishing Skills** | **16** local domain skills (`kdp-revision-book-engine`, `rapid-revision-trio-engine`, `literary-companion-engine`, `guided-source-tour-engine`, `step-into-engine`, `cinema-quick-story-engine`, `ocr-ancient-atlas-tour-engine`, `escape-room-engine`, `ks1/ks2/ks3/gcse` engines, etc.) | `.agents/skills/*` | Codified quality gates & anti-boilerplate rules ready to reuse |

> **Freeze Note (Respect Active Teaching!):** Three KS3 units (`medieval_england`, `monarchy_religion_power`, `great_war_part2`) are **classroom-frozen** as of `22 Dec 2026`. Read-only reuse for planning/hardcover mockups is fine later, but **do not edit their prose, audio, or printed classroom PDFs** until teaching finishes.

---

## 2. 100% Bulletproof Commercial Copyright Architecture (`audit_kdp_commercial_rights.cjs` Blueprint)

### 2.1 Surgical License Audit of `scripts/master_rights_database.json` (`9,611` Entries)

Audited on 25 Dec 2026 across all **84** unit buckets (**`9,611` total entries**; `6,774` unique file/URL keys; `public/data/master_rights_register.json` header reads `9,591` as of `2026-12-24` — sync register metadata during the next run). Every single row carries `commercial_use_permitted: true`, **yet license-by-license commercial suitability diverges sharply**:

| License Classification (Surgical) | Count | Share | Paid KDP Paperback / HC | Paid Kindle eBook | Action Inside `audit_kdp_commercial_rights.cjs` |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Public Domain (expired / pre-1931 / art)** | **4,860** | `50.57%` | ✅ ALLOW *(verify 2D vs 3D & death yr)* | ✅ ALLOW | Pass if not a modern 3D museum photo |
| **`CC BY-SA` (2.0 / 2.5 / 3.0 / 3.0 de / 4.0) + GFDL (`1`)** | **1,557** | **`16.20%`** | ⚠️ **STRIP** *(SA layout risk)* | ❌ **HARD BLOCK** *(DRM conflict)* | Auto-replace with `PD`/`CC0`/`CC BY` or Hub SVG; allow **only** if `--allow-cc-by-sa-print-only` + DRM OFF |
| **`CDPA s.30(1ZA)` Fair Dealing Quotation** *(text-only, 0 images)* | **662** | `6.89%` | ⚠️ **UK CRITIQUE ONLY** | ⚠️ **UK CRITIQUE ONLY** | Require `wordCount <= 80`, analytical framing, full citation, **block** US-only commercial anthology reprints unless PD |
| **US Federal Gov PD (`17 U.S.C. § 105` / NARA / NASA / DoD)** | **622** | `6.47%` | ✅ ALLOW | ✅ ALLOW | Verify *employee* work (not contractor or **private** Presidential diary!) |
| **`CC BY` (2.0 / 2.5 / 3.0 / 4.0, non-SA)** | **448** | `4.66%` | ✅ ALLOW *(full credit)* | ✅ ALLOW *(full credit)* | Auto-emit author + title + license + changes line into Picture Credits |
| **`CC0 1.0` / Public Domain Dedication** | **429** | `4.46%` | ✅ ALLOW *(gold tier)* | ✅ ALLOW *(gold tier)* | Preferred tier for Museum & 3D objects (Met, Smithsonian, Rijksmuseum, Wellcome) |
| **UK Crown Copyright Expired (`CDPA s.163`)** | **343** | `3.57%` | ✅ ALLOW *(check date!)* | ✅ ALLOW *(check date!)* | Pass if photo taken `< 1 Jun 1957` OR published `< 1976`; block unpublished pre-1989 (locked to `31 Dec 2039`) |
| **Hub IP / Natural Earth (`d3-geo`, SVGs)** | **323** | `3.36%` | ✅ ALLOW | ✅ ALLOW | Owned HistoryStep IP (note: `cme_new` `syria_fatah.svg` triggers `"All Rights"` label—safe) |
| **Missing `rights_status` (`callsign_archive` only)** | **223** | `2.32%` | — *(web avatars)* | — *(web avatars)* | **Schema fix:** read `rights_tier || rights_status || license_tier` |
| **`OGL v3.0` (UK Open Government Licence)** | **68** | `0.71%` | ✅ ALLOW *(credit statement)* | ✅ ALLOW *(credit statement)* | Auto-append required `"Contains public sector information licensed under the Open Government Licence v3.0"` |
| **Other / Review (`other_needs_review` + `Other_Open_Verify`)** | **48** | `0.50%` | ⚠️ **MANUAL SIGN-OFF** | ⚠️ **MANUAL SIGN-OFF** | Hold until normalised (`VRTS`, `VDK`, `Talbot House`, `EP Open Reuse`, etc.) |
| **`ODbL 1.0` (OpenStreetMap / OpenFreeMap bakes)** | **28** | `0.29%` | ✅ ALLOW *(credit `© OSM`)* | ✅ ALLOW *(credit `© OSM`)* | Auto-print `© OpenStreetMap contributors (ODbL 1.0)` on Credits page |
| **`CC BY-NC` / `NC-SA` / `ND` / `CDPA s.32`** | **0** | `0.00%` | ❌ HARD BLOCK | ❌ HARD BLOCK | Keep hard regex guard so zero NC/ND/s.32 assets can ever slip in |
| **TOTAL** | **9,611** | **100.00%** | — | — | **Zero `commercial_use_permitted: false` rows — clean baseline, needs SA/3D/text hardening** |

### 2.2 Specific Red Flags Caught Today (Fix Before Uploading Paid Titles)

1. **`scripts/assets/kdp/cover_gcse_cold_war_inf_1987.jpg`:** Exists on disk and powers Book 4 (`gcse_cold_war`), but has **no exact-path row** in `master_rights_database.json` (must verify it is a White House Photographic Office / NARA `PD-USGov` frame and register exact path before upload).
2. **`CC BY-SA` Concentration in Upcoming Books:** `1,552` raster images across `82` units carry `CC BY-SA` — highest in `weimar_nazi_germany` (`91`), `gcse_cold_war` (`62`), `migrants_britain` (`58`), `crime_punishment` (`49`), `cme_new` (`47`), `ks2_anglo_saxons_vikings` (`46`), `richard_and_john` (`44`), `aqa_norman_england` (`42`), `ks2_romans` (`40`), `ks2_stone_to_iron_age` (`38`), `aqa_conflict_interwar` (`37`), `anglo_saxon_norman` (`36`), `aqa_germany` (`36`), and `step_into_divided_berlin` (`34`). *(Good news: our **5 built KDP covers & inline plates** already passed clean — Carter Library `PD-USGov`, Woburn Armada `PD`, NARA `PD`, Rijksmuseum `CC0`, NAC Poland `PD`, Wellcome `CC BY 4.0`, IWM `s.163` Crown Expired — except Cold War's unregistered cover path!)*
3. **British Museum `157` Mentions (`54` 3D-object photos!):**
   - `edexcel_medicine` `Source D` (*Pewter Pilgrim Souvenir Badge*): labelled `"Public Domain / CC BY-SA 4.0 Museum Photograph"` → **must swap for paid KDP**.
   - `water_and_sanitation` `Source C` (*Roman Bronze Strigils*): labelled `"Public Domain (Ancient Roman Artefact)"` → **mislabelling trap** (ancient object ≠ PD modern museum photograph!).
   - `first_british_empire` `Museum Exhibit 6` (*Cobalt-Blue Glass Sugar Bowl*): same 3D-object mislabelling trap.
   - `ks2_romans` `Museum Exhibit 3` (*Bronze Head of Claudius*): `CC BY-SA 3.0` → swap to `CC0`/`PD` or independent photographer `CC BY`.
4. **Literary Companion Post-1956 Copyright Hits:**
   - **`the_shoah`** (`Richard Dimbleby`, d. **1965** — BBC copyright/estate until **2035**; **`Primo Levi`**, d. **1987** — estate until **2057**). Replace with original Hub micro-history + pre-1956 PD witnesses (or keep strictly in non-commercial critique / seek permission).
   - **`cold_war`** (`Harry S. Truman` private Potsdam diary, d. **1972**). Confirm Truman Library public-domain status (private presidential papers are **not** automatically `17 U.S.C. § 105`) before commercial reprint; otherwise paraphrase in original Hub prose.
   - **`ks2_ww2`** (*The Song of Potato Pete*, Ministry of Food 1941): **SAFE** — published Crown Copyright expired in **1991**.
   - **`the_shoah`** (*Mordechai Anielewicz Final Letter*, May 1943): UK `life + 70` expired **2013** — verify US foreign/unpublished term (`2013` vs `URAA`) if distributing on `Amazon.com`.
5. **False-Positive Hygiene:** `J. Paul Getty Museum` (`3` rows) is Getty's **Open Content CC0** museum (SAFE!), *not* Getty Images stock agency. Allowlist `getty.edu` / `j. paul getty museum` while blocking `gettyimages.com`.

### 2.3 Hard Commercial-Book Allowlist vs Blocklist Rules

| Category | ✅ HARD ALLOWLIST (Commercial Worldwide Print + Kindle DRM-Safe) | ❌ HARD BLOCKLIST (Never in Paid Amazon Books) |
| :--- | :--- | :--- |
| **2D Paintings, Prints, Maps, Engravings** | Faithful flat 2D scans of works whose creator died **`<= 1956`** *(UK/EU)* **AND** published **`<= 1931`** *(US, rolling annually)*. Anchored in UK law by ***THJ Systems Ltd v Sheridan* [2023] EWCA Civ 1354** ("free and creative choices" test — flat technical scans attract no fresh UK copyright!). | Any post-1956 artist; Bridgeman/Alamy/Getty Images/Shutterstock watermarks; modern book-cover photography; UK museum website downloads under restrictive `Terms of Use` *where contractual T&Cs forbid commercial reuse*. |
| **3D Museum Objects, Sculptures, Artefacts** | **True Open Access `CC0` / PDM** from **The Met Open Access**, **Smithsonian Open Access**, **Rijksmuseum**, **Wellcome Collection** (`CC0`/`CC BY 4.0`), **Getty Open Content**, **Cleveland Museum of Art**, OR independent visitor photos licensed **`CC0` / `CC BY`** (non-SA). | **British Museum `CC BY-NC-SA 4.0`** (photos & 3D Sketchfab scans!); **IWM Non-Commercial Licence** items (unless verified expired Crown Copyright); **Royal Collection Trust / NPG UK** *modern* photographs of 3D objects; **any `CC BY-SA` photo** in DRM-enabled Kindle eBooks; any row calling a *modern photo* "PD because object is ancient". |
| **Official Government & Maps** | **US Federal Gov (`17 U.S.C. § 105`)** works by federal employees on duty (NARA, DoD, NASA, LoC FSA/OWI); **UK Crown Copyright** photos taken `< 1 Jun 1957` OR published `< 1976`; **`OGL v3.0`**; **Natural Earth** (`PD`, Hub `d3-geo` renders); **OpenStreetMap** static bakes (`ODbL 1.0`, attributed). | Contractor photos marked `©` inside US/UK archives; **unpublished** pre-1989 UK Crown records (locked until **31 Dec 2039**!); **private diaries** of US Presidents (`Truman 1972`, `Eisenhower 1969`, `LBJ 1973`). |
| **Literary Companion & Primary Texts** | **UK + US Safe Window (`1 Jan 2027`):** Author died **`<= 1956`** **AND** first published **`<= 1931`**; OR **pre-1976 published Crown text**; OR **original Hub `storied_micro_history` prose** (100% copyright owned by HistoryStep). | Any post-1956-death author (e.g., Dimbleby 1965, Levi 1987, Orwell 1950 ok in UK — **WAIT:** Orwell's *1984*/*Animal Farm* are still **US copyright until 2040/2044**! Always check *both* UK and US!); modern translations (translators hold independent `life + 70` copyright — use **pre-1931/pre-1956 translators** or fresh Hub prose!). |
| **Paper 3 Historian Viewpoints** | **100% original HistoryStep synthetic Interpretations 1 & 2** written in contrasting historiographical styles (zero named living-historian fabrication, zero lifted paragraphs from AQA/Edexcel/Hodder/Pearson textbooks!). | Verbatim copying from living/post-1956 historians, Pearson/Hodder/CGP textbooks, or past exam papers (even short passages of copyrighted exam stimulus!). |
| **Exam-Board Trademarks & Disclaimers** | Nominative factual reference only (`"aligned to Pearson Edexcel GCSE 9–1 History (1HI0)"`) + **mandatory independent disclaimer** on cover, copyright page, and Amazon listing: *"Independent publication by HistoryStep. Not endorsed by, sponsored by, or affiliated with Pearson Education Ltd, Edexcel, AQA, OCR, Cambridge Assessment International Education, or any exam board."* | **Never** use exam-board logos, trade-dress colour clones (e.g., Pearson purple/Hodder banners), `"Official"`, `"Approved"`, `"Endorsed"`, or copy-pasted mark-scheme rubric tables verbatim. |
| **Mandatory KDP AI Disclosure** | Match our live listing standard verbatim: *Texts: "Some sections, with extensive editing" (`Gemini`); Images: "None" (100% genuine museum archives & Hub vector diagrams); Translations: "None".* | **Zero** AI-generated historical photos, portraits, or fake archival plates. |

> **Why Strip `CC BY-SA` from Paid Amazon Books?**  
> Under CC BY-SA 4.0 §2(a)(5)/§3, applying **Effective Technological Measures (DRM)** violates the licence. While KDP now allows *DRM-free* downloads (EPUB/PDF), selling a DRM-free `CC BY-SA` book means buyers legally *may* redistribute the compiled adapted work freely — which triggers Amazon price-matching to **£0.00** and risks losing revenue! Stripping `CC BY-SA` from paid books (using `PD` / `CC0` / `CC BY` / `OGL v3.0` / `Hub IP` exclusively) keeps every paid paperback, hardcover, and Kindle eBook **100% DRM-safe, proprietary, and immune to viral ShareAlike**.

### 2.4 Technical Blueprint: `scripts/audit_kdp_commercial_rights.cjs`

Create as a **hard-fail compiler hook** invoked by **all** KDP compilers (`generate_kdp_rapid_revision_book.mjs`, `generate_kdp_ebook.mjs`, `generate_kdp_hardcover_treasury.mjs`, `generate_kdp_museum_companion.mjs`, `generate_kdp_500_quiz.mjs`, `generate_kdp_ks2_detective.mjs`):

```text
CLI:
  node scripts/audit_kdp_commercial_rights.cjs --manifest=<book_assets.json> --format=paperback|hardcover|ebook [--market=UK|WORLD] [--emit-credits=out.html] [--strict]
  node scripts/audit_kdp_commercial_rights.cjs --scan-all-kdp   # audits all 5 built books + exports JSON gap list
```

**Core Modules (8-Gate Pipeline, Exit `1` on ANY error):**
1. **Dynamic Year Rollover Calculator:** Computes `ukMaxDeathYear = currentYear - 71` (`1956` on 1 Jan 2027), `usMaxPubYear = currentYear - 96` (`1931` on 1 Jan 2027), `crownMaxPubYear = currentYear - 51` (`1976` on 1 Jan 2027), plus hardcoded `1957-06-01` pre-1957 UK photo rule and `2039-12-31` unpublished Crown lock.
2. **Schema Normaliser:** Flattens `scripts/master_rights_database.json` indexing both exact `asset_path` AND basename fallback, reading `rights_status || rights_tier || license_tier || license`, `creator`, `repository`, `accession_id`, `source_url`, `date`, `commercial_use_permitted`.
3. **Gate 1 — Path Registration:** Fails if *any* raster image (`jpg/jpeg/png/webp/gif`) rendered into a book HTML/EPUB has no exact-path rights row (immediately catches `cover_gcse_cold_war_inf_1987.jpg`!).
4. **Gate 2 — Hard Banlist & Stock Block:** Fails on `NC`, `NC-SA`, `ND`, `CDPA s.32`, `gettyimages`, `alamy`, `bridgeman`, `shutterstock`, `istock`, `dreamstime`, `adobe stock`, `corbis`, `bm.*non-?comm`, or `sketchfab` British Museum references (`j. paul getty museum` / `getty.edu` explicitly allowlisted).
5. **Gate 3 — `CC BY-SA` / `GFDL` Stripper:** Hard-fails on `BY-SA` / `ShareAlike` / `GFDL` for `ebook`, `paperback`, and `hardcover` (zero exceptions in `--strict` commercial mode). Outputs exact **open-access replacement suggestions** querying Met / Smithsonian / Rijksmuseum / Wellcome `CC0` API hints!
6. **Gate 4 — 3D Museum Object Fraud Detector:** Flags any `British Museum` / `Royal Collection` / `V&A` / `NPG` / `IWM` asset whose title matches 3D keywords (`bust|statue|sculpture|coin|badge|bowl|vase|tablet|cylinder|relief|plaque|sword|helmet|brooch|mummy|sarcophagus|stele|vessel|bronze|pewter|ivory|terracotta`) **unless** license explicitly verifies `CC0` / `CC BY` (non-SA) / independent Commons photographer release / pre-1931 published plate.
7. **Gate 5 — Text / Literary Companion Dual-Jurisdiction Gate:** Checks every quoted literary/primary extract's `authorDeathYear`, `firstPublishedYear`, and `translatorDeathYear` against UK (`<= 1956`) AND US (`<= 1931` if `market=WORLD`), flagging `CDPA s.30(1ZA)` extracts > `80w` or lacking analytical critique, and blocking known restricted authors (`Dimbleby 1965`, `Levi 1987`, `Truman private diary 1972`, US-locked Orwell/post-1931 translations).
8. **Gate 6 — Exam-Board Trademark & Auto Picture Credits Emitter:** Checks cover/copyright/listing strings for banned claims (`"official"`, `"endorsed by"`, `"approved by"`, board logos) + mandatory independent disclaimer. Emits a clean **auto-generated Picture Credits & Acknowledgements HTML/EPUB page** listing every image/map by page number, creator, date, repository, accession ID, licence (`CC0`, `CC BY 4.0`, `OGL v3.0` statutory phrase, `© OSM ODbL 1.0`, `PD-USGov`, `THJ v Sheridan` note for 2D PD scans), and `Modifications:` line for any `CC BY` crops/greyscale conversions!

---

## 3. 6-Slot Weekly Multi-Format Product Matrix (KDP 2-Per-Format Cap)

Amazon KDP enforces a **hard limit of 2 new titles per format per week** (both **creation** and **first submission** counters tracked independently; **exceptions removed** — resets every **Sunday 00:00 UTC**; edits to *already-published* live titles do not count). That gives HistoryStep a clean **6-slot weekly publishing factory**:

```mermaid
flowchart LR
    R["Sunday 00:00 UTC\nKDP Weekly Reset"] --> PB["Paperbacks (2/week)\nA4 Blurt / Mocks / 6×9 Quiz / KS2 Detective"]
    R --> EB["Kindle eBooks (2/week)\nNon-Write-In GCSE / Narrative & Museum / 500-Quiz"]
    R --> HC["Hardcovers (1–2/week)\n6×9 Cream Narrative Treasuries & Library Editions"]
    PB --> G["audit_kdp_commercial_rights.cjs\n(Hard-Fail 0 SA / 0 NC / Credits Page)"]
    EB --> G
    HC --> G
    G --> L["Amazon.co.uk + Author Central\n+ Free QR/Link Companion"]
```

### 3.1 The 3 Format Lanes & Exact Specs

| Format Slot | Product Line | Trim / Specs | Price Band (UK) | Net Royalty / Sale | KDP Select? |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Paperback #1 & #2** *(2/wk)* | **A4 GCSE 1-Min Blurt Book** *(Edexcel `1HI0`, AQA `8145`, `4HI1`, `0470`, `J198`)* | `8.27×11.69"` A4, B&W white, **96–104p** *(cap `<= 110p` for £2.15 flat!)*, Matte | **£7.99–£8.99** | **£2.64–£3.24** *(60%)* | N/A |
| **Paperback (Alt)** | **GCSE Unseen Mock Practice Book** *(4–5 full unseen papers + Source Booklet + Grade 9 models)* | `8.27×11.69"` A4, B&W white, **104–110p** (or `136–148p` if 5 full papers w/ tear-out sources) | **£8.99–£9.99** | **£3.24–£3.84** *(at 104–110p)* | N/A |
| **Paperback (Alt — Urgent Niche)** | **AQA Rotating Historic Environment 16-Mark Masterclass** *(Year-badged: `FOR 2027 EXAMS` Armada & Hastings; `FOR 2028 EXAMS` Kenilworth & White Tower; `2029` Burghley's & Castle Acre)* | `8.27×11.69"` A4, B&W white, **56–64p** (`£2.15` flat print!) | **£7.99** *(hits 60%!)* | **£2.64** | N/A |
| **Paperback (Alt — Blue Ocean)** | **OCR Ancient History (`J198`) Combined** *(P1: Persia & Alexander; P2: Rome & Cleopatra)* + **Edexcel iGCSE (`4HI1`) & CIE (`0470`)** | `8.27×11.69"` A4, B&W white, **96–110p** (`£2.15` flat print!) | **£9.99** *(£8.99–£10.99)* | **£3.84** | N/A |
| **Paperback (Alt — Evergreen)** | **KS3 Complete Year-Group Workbooks (`Y7`, `Y8`, `Y9`)** *(Home-Ed monochrome + Parent Answer Keys + QR Read-Aloud)* + **KS2 Workbooks** & **KS1 First History Workbook (6 units)** | `8.27×11.69"` A4, B&W white, **104–110p** (`£2.15` flat print!) | **£8.99–£9.99** | **£3.24–£3.84** | N/A |
| **Paperback (Alt — Global)** | ***"5-Minute True History" Read-Aloud Anthologies*** *(from `173` Literary Companions / ~135k words — age-banded `Ages 7–11` / `Ages 11–15`, NO UK `KS2`/`KS3` label so US/CA/AU buyers convert!)* | `6×9"` cream paper, **160–220p** | **£8.99–£9.99** | **£2.34–£3.54** | N/A |
| **Paperback (Alt — High AOV)** | **4-Topic GCSE Mega-Omnibuses** *(non-write-in knowledge + models + 400 Q&As, e.g. Edexcel Classic 4, AQA Core 4)* | `8.27×11.69"` A4 *or* `6×9"`, **~280p** | **£15.99–£16.99** | **~£5.50–£6.15** | N/A |
| **Paperback (Alt)** | **Pocket 6×9" 500-Quiz Book** *(reframed: `"Test Your Teenager: 500 GCSE History Questions"`)* | `6×9"` Regular, B&W white, **108–110p** (`£1.93` flat!) *or* `140p` (`£2.25`) | **£7.99** *(hits 60%!)* | **£2.86** *(110p)* / **£2.54** *(140p)* | N/A |
| **Paperback (Alt)** | **KS2 History Detective Activity & Escape Book** *(Ages 7–11, puzzles, timelines, cipher codes, museum clues)* | `8.27×11.69"` A4 *or* `6×9"`, B&W white, **80–104p** *(from 3 KS2 Escape Labs + 12 KS2 units)* | **£7.99** *(or £6.99 gift)* | **£2.64** @ £7.99 *(£1.35 @ £6.99)* | N/A |
| **Kindle eBook #1 & #2** *(2/wk)* | **Non-Write-In GCSE Digital Guide** *(No blank blurt boxes! Notes + 120-Quiz tap-jump + Grade 9 Models + clickable Studio Audio links)* | Reflowable EPUB3, **strictly `< 5 MB`**, clean greyscale/spot-colour diagrams | **£3.99** *(70% tier)* | **£2.44–£2.65** *(less £0.10/MB)* | **NO — Wide!** *(prose on web)* |
| **Kindle eBook (Alt)** | **Read-Aloud, Museum & Audio-Tour eBooks** *(`5-Min True Stories`, `40 Objects`, `Museum Detectives`, `40 Paintings`, `London`)* | Reflowable EPUB3, **`< 5 MB`** *(thumbnails `<= 900px` WebP/JPEG; full zoom online)* | **£2.99–£3.99** | **£1.79–£2.65** | **Book-Only Only** *(see warning!)* |
| **Kindle eBook (Alt)** | **500-Quiz Interactive eBook** & **4-Topic GCSE Mega-Omnibus eBook** | Reflowable EPUB3, **`< 3.5 MB`** | **£3.99 / £7.99–£9.99** | **£2.44 / £5.24–£6.64** | **500-Quiz: YES** *(if book-only)*; Omnibus: **NO** |
| **Hardcover #1 & #2** *(Held for Nielsen ISBNs)* | **Gift Anthologies & Multi-Unit Compendiums ONLY** *(`5-Min True Stories`, `40 Objects`, `Treasury of Ancient Worlds`, `Story of Britain Vol 1–2`, `4-Topic GCSE Mega-Omnibuses` — ZERO single-unit GCSE library hardcovers!)* | **`6×9"` Regular Trim** *(saves £0.36–£0.50/copy vs `6.14×9.21"`!)*, B&W **cream paper**, **180–280p**, Matte Case Laminate | **£15.99–£22.99** | **£3.00–£6.80** *(60%)* | N/A *(no KDP ED — use IngramSpark!)* |

> **Commercial Funnel & Brand Protection Extras (2026–27):**
> - **Inside-Back-Cover B2B Teacher Bridge:** Every paperback carries a quiet 2-line teacher box beneath the free audio QR: *"Teaching this unit? Class sets (30+ copies) direct at school-department rates + full teacher guides at `historystep.co.uk/schools/`."* One £7.99 inspection purchase can convert into a **30-copy Author Copy invoice at £5.50/copy** or a **£250/yr school licence**.
> - **2-Page *"5-Minute Parent Guide"*:** Add upfront in every KS2/KS3/GCSE book (*"No History Degree Needed"*) because parents — not teens — hold the Amazon Prime account.
> - **Post-Profit Milestone — UKIPO Trademark (`£170`, Classes 16 & 41):** Unlocks **Amazon Brand Registry** (Premium A+ video modules showing real-hands book flip-throughs + official HistoryStep Amazon Storefront).
> - **Phase 3 (Q4 2027 FBA Opportunity):** Print boxed 60-card decks from our **281 Duplex A5 Revision Cards** (*Medicine* & *Weimar* first) at **£9.99–£11.99** to compete directly with CGP Flashcards.

> **Critical Rule on Kindle Creation Counter + KDP Select:**
> - **Don't waste slots creating drafts early!** KDP counts *draft creation* (`2/format/week`), not just clicking Publish. Prepare PDFs/EPUBs locally on `G:\My Drive\HistoryStep Exports\kdp\` and only click *"Create New Title"* inside KDP during that title's assigned Sunday slot.
> - **Never enroll a GCSE Digital Guide in KDP Select / KU** if its chapter text appears free on `historystep.co.uk`. Publishing **Non-Select (Wide)** preserves **full 70% royalties** (`£1.77–£12.99`) *and* lets HistoryStep host free web companions legally — while enabling **direct sales / school site-licence bundles** later! Use KDP Select/KU **strictly** for **100% exclusive book-only eBooks** (e.g., bespoke compiled *500-Quiz* or unreleased *Treasury* anthologies not published verbatim on the open web).

---

## 4. Museum Object, Paintings & Guided Audio-Tour Publishing Line

HistoryStep already owns an extraordinary, fully Studio-voiced museum layer (**324 Museum v2 Audio Close-Looks**, **2,361 Guided Source Tours**, **64 Two-Voice Masterpiece Gallery stories**, **4 Step Into places**, and **604 Cinema Quick Story lessons**). None of our competitors (CGP, Pearson, Hodder) own anything close to a museum-curated audio book network!

### 4.1 Zero-Risk, Low-Delivery-Fee Architecture (Dual Print + Kindle)

| Challenge | HistoryStep Publishing Solution |
| :--- | :--- |
| **Copyright Risk on Museum Objects** | Curate **strictly from `CC0` / `PDM 1.0` / `PD` / `CC BY` (non-SA) / `OGL v3.0`** — prioritising **The Met Open Access**, **Smithsonian Open Access**, **Rijksmuseum**, **Wellcome Collection**, **NARA**, and **Library of Congress**. Automatically substitute out British Museum `CC BY-NC-SA` & `CC BY-SA` plates before compiling. *(Note: audio scripts are 100% original HistoryStep prose and contain **zero** museum-location/slot identifiers per our Evergreen Audio Law!)* |
| **Kindle `£0.10/MB` Delivery Fee Trap** | Full-res museum plates blow a Kindle EPUB past `25 MB` (**£2.50 fee** → wipes out a £3.99 book!). **Fix:** Downsample inline Kindle museum plates to **`750–900 px` wide, greyscale/sRGB JPEG q68 (~45–75 KB/plate)** so a **40-object Museum Companion eBook stays `<= 3.8–4.8 MB` (`£0.38–£0.48` fee → £2.46–£2.53 net royalty at £3.99!)**. Pair every plate with a **clickable HTTPS deep-link** to the full-resolution zoomable web viewer + Studio Audio Close-Look! |
| **Print Edition Companion Experience** | `6×9"` or `6.14×9.21"` matte paperback/hardcover with crisp **300-DPI halftoned plates** (zero extra ink cost inside B&W!) + **`14 mm` QR code** linking straight to `https://historystep.co.uk/museum/?exhibit=<id>&autoplay=1` (zero login, phone camera instant play!) + *What to Look For*, *Historian's 60-Second Close-Look*, *Mystery Clue*, and *Pause & Discuss*. |
| **Age Safeguarding Fence** | Separate **KS1/KS2 Wonder Editions** (`ks2Safe: true`, zero war atrocities/graphic conflict, e.g. *Ancient Treasures & Secret Clues*) from **KS3/GCSE Depth Editions** (incl. *Protest, Satire & Propaganda* and solemn memorials with dignified tone). |

### 4.2 Flagship 4-Book Museum & Audio-Tour Lineup

1. ***Step Into History: 40 Objects That Changed the World* (Ages 11–16 & Curious Adults):** Curated from our `324` Museum v2 Audio Close-Looks + `64` Gallery Two-Voice stories across Ancient, Medieval, Empire, Revolution & 20th-Century wings. Available as **`6×9"` Paperback (£8.99)**, **Cream Hardcover (£16.99)**, and **`< 4.8 MB` Clickable Audio Kindle eBook (£3.99)**.
2. ***Museum Detectives: 30 Amazing Objects for Young Explorers* (KS2, Ages 7–11):** Drawn from our `12` KS2 units (`72` objects — Egypt, Greece, Stone Age, Benin, Baghdad, Maya, Romans, Vikings, Victorian, WW2) + `Step Into: Wartime London`. Zero gore, playful detective clues, printable activity spreads in paperback (£7.99) + audio-linked eBook (£2.99).
3. ***History in 60 Seconds: 40 Iconic Paintings, Cartoons & Speeches* (GCSE & Sixth Form Companion):** Built directly from our **Two-Voice Masterpiece Gallery** (`64` specs) + standout **Guided Source Tours** (`Source A–E` historical cartoons by Gillray, Punch, Low, Berryman, etc. — all pre-1956/PD checked!). Teaches visual source analysis without dull exam jargon.
4. ***Walk Through Time: Four Historic Places (Audio Walking & Armchair Guide)*:** Powered by our **4 `Step Into` journeys** (`1666 London`, `Wartime London`, `Ypres Salient`, `Divided Berlin`) — split into **Junior London Edition** (KS1/KS2 safe!) and **Conflict & Memory Edition** (`Ypres` + `Berlin`, KS3/GCSE & adult heritage travellers, **only after swapping `34` `CC BY-SA` Berlin plates for NARA/`CC0`/`PD` equivalents!**).

---

## 5. Prioritised 12-Week Sunday Publishing Calendar (Dec 2026 – Mar 2027)

### 5.1 Real 2027 UK Exam Calendar Anchors
- **Public Domain Day 2027:** **Friday 1 January 2027** (UK `<=1956` deaths / US `<=1931` publications!)
- **UK Easter School Holidays 2027:** **Fri 26 March – Sun 11 April 2027** *(peak Easter revision buying spike!)*
- **GCSE Paper 1 (AM):** **Thu 20 May 2027** — **BOTH** Edexcel `1HI0` (`10–13`) **AND** AQA `8145` Paper 1
- **GCSE Paper 2 (AM):** **Fri 28 May 2027** — **BOTH** Edexcel `1HI0` (`2A–2W`) **AND** AQA `8145` Paper 2
- **GCSE Paper 3 (PM):** **Wed 9 June 2027** — Edexcel `1HI0` (`30–33`)

> **Why Weeks 1–12 End on 20 March 2027:** Finishing **all 12 weeks by Sat 20 March 2027** puts our **entire flagship catalogue live 6 days BEFORE Easter holidays begin** — capturing maximum organic search indexing, teacher sharing, and parent basket-building ahead of the May/June exams!

### 5.2 Week-by-Week Wave 1–3 Launch Queue (Strictly `<= 2` Per Format/Week, `Sunday 00:00 UTC Reset`)

> **Pre-Cycle Completed (Submitted Before Sun 27 Dec 2026 — `0` Future Slots Used):**
> - **✅ `edexcel_medicine`** — Paperback (`Y5KC96T5N0P`, 104p) + Kindle (`A28XVIZ5H9MV50`, £3.99) — *In Review*
> - **✅ `weimar_nazi_germany`** — Paperback (`6DAVKY9GJGF`, 96p) + Kindle (`A1YUYM4PUTNVB8`, £3.99) — *In Review*
>
> That gives **12 full fresh Sunday cycles** before UK Easter holidays begin (`Fri 26 Mar 2027`) = **24 Paperback slots** + **24 Kindle eBook slots** + separate **Hardcover slots** (held until Nielsen UK 100-ISBN pack `£387` is funded, or optional Amazon-only gift pilot from Feb).

| Wave | Wk | Sunday Reset (UTC) | Paperback #1 (`2/wk` cap) | Paperback #2 (`2/wk` cap) | Kindle eBook #1 (Wide `<5MB`) | Kindle eBook #2 (Wide / Book-Only) | Hardcover Lane |
| :--- | :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| **Wave 1: Built & Urgent** | **1** | **Sun 27 Dec 2026** | **Edx P2/B4 Elizabeth (`eee`)** *(92p, `FOR EDEXCEL`)* | **Edx P2/P4 Cold War (`gcse_cold_war`)** *(92p, `FOR EDEXCEL`, 18-fact p. 85)* | `eee` Digital Guide (£3.99, Wide) | `gcse_cold_war` Digital Guide (£3.99, Wide) | Hold for Nielsen ISBNs |
| **Wave 1: Built & Urgent** | **2** | **Sun 3 Jan 2027** | **Edx P2/P5 Middle East (`cme_new`)** *(92p, `FOR EDEXCEL`, BUILT)* | **Edx P1/10 Crime & Punishment (`crime_punishment`)** *(98p, `FOR EDEXCEL`, BUILT)* | `cme_new` Digital Guide (£3.99, Wide, BUILT) | Crime Digital Guide (£3.99, Wide, BUILT) | Hold for Nielsen ISBNs |
| **Wave 1: Built & Urgent** | **3** | **Sun 10 Jan 2027** | **AQA 2027 Spanish Armada** *(16m Masterclass, 56–64p)* | **AQA 2027 Battle of Hastings** *(16m Masterclass, 56–64p)* | AQA 2027 Armada Digital Guide (£3.99) | AQA 2027 Hastings Digital Guide (£3.99) | Hold for Nielsen ISBNs |
| **Wave 2: Mocks & Blue Ocean** | **4** | **Sun 17 Jan 2027** | **Edx Medicine — 4 Unseen Mocks** *(108p)* | **Edx Weimar — 4 Unseen Mocks** *(104p)* | *5-Minute True History Stories* (`Ages 7–11`, £2.99) | *Step Into History: 40 Objects* (£3.99) | Hold / optional pilot |
| **Wave 2: Mocks & Blue Ocean** | **5** | **Sun 24 Jan 2027** | **Edx P2/P3 American West** *(96p)* | **Edx P2/B1 Anglo-Saxon & Norman** *(96p)* | American West Digital Guide (£3.99) | Anglo-Saxon & Norman Digital Guide (£3.99) | Hold for Nielsen ISBNs |
| **Wave 2: Mocks & Blue Ocean** | **6** | **Sun 31 Jan 2027** | **OCR `J198` Paper 1** *(Persia & Alexander, £9.99)* | **OCR `J198` Paper 2** *(Rome & Cleopatra, £9.99)* | OCR `J198` P1 Digital Guide (£3.99) | OCR `J198` P2 Digital Guide (£3.99) | Hold for Nielsen ISBNs |
| **Wave 2: Mocks & Blue Ocean** | **7** | **Sun 7 Feb 2027** | **Edexcel iGCSE `4HI1`** *(Germany / Cold War, £9.99)* | **CIE iGCSE `0470`** *(20th-C Core, £9.99)* | iGCSE `4HI1` Digital Guide (£3.99) | CIE `0470` Digital Guide (£3.99) | Hold for Nielsen ISBNs |
| **Wave 3: AQA Big 4 & Evergreen** | **8** | **Sun 14 Feb 2027** | **AQA `8145` Germany 1890–1945** *(96p)* | **AQA `8145` Elizabethan** *(96p + QR Site Lab)* | AQA Germany Digital Guide (£3.99) | AQA Elizabeth Digital Guide (£3.99) | Optional *40 Objects* HC (once Nielsen) |
| **Wave 3: AQA Big 4 & Evergreen** | **9** | **Sun 21 Feb 2027** | **AQA `8145` Inter-War 1918–39** *(96p)* | **AQA `8145` Health & People** *(104p)* | AQA Inter-War Digital Guide (£3.99) | AQA Health Digital Guide (£3.99) | Optional *5-Min True Stories* HC |
| **Wave 3: AQA Big 4 & Evergreen** | **10** | **Sun 28 Feb 2027** | **Edx P3/33 USA 1954–75** *(96p)* | **3rd Unseen Mock Book** *(Cold War / Elizabeth or AQA Germany)* | USA 1954–75 Digital Guide (£3.99) | *Test Your Teenager: 500 GCSE Quiz* *(Book-Only KU test, £3.99)* | Optional *Ancient Worlds* HC |
| **Wave 3: AQA Big 4 & Evergreen** | **11** | **Sun 7 Mar 2027** | **KS3 History Year 7 Complete Workbook** *(104–110p)* | **KS3 History Year 8 Complete Workbook** *(104–110p)* | *Museum Detectives* (`Ages 7–11`, £2.99) | *History in 60s: 40 Paintings & Cartoons* (£3.99) | Optional *Story of Britain Vol 1* HC |
| **Wave 3: AQA Big 4 & Evergreen** | **12** | **Sun 14 Mar 2027** | **KS3 History Year 9 Complete Workbook** *(104–110p)* | ***5-Minute True History Stories*** *(`Ages 7–11`, `6×9"` Cream PB)* | *Edexcel Classic 4 Mega-Omnibus* (£7.99–£9.99) | *Walk Through Time: London* (`Ages 5–11`, £2.99) | Optional *Edx Classic 4 Omnibus* HC + IngramSpark |

**12-Week Cumulative Output (Pre-Easter Lock, 12 Days Before Holidays!):** **24 Paperbacks** (`3` already-built Edexcel + `4` high-volume Edexcel + `4` AQA Big 4 + `2` urgent AQA 2027 Sites + `3` Unseen Mock Books + `2` OCR `J198` + `2` iGCSE + `3` KS3 Year-Group Workbooks + `1` global *5-Min True Stories* PB) + **24 Kindle eBooks** + **Gift/Compendium Hardcovers** (strictly after Nielsen ISBNs — zero single-unit GCSE library hardcovers!).  
**Post-Easter Phase 2 (Weeks 13–20, Apr–May 2027):** Remaining Edexcel `1HI0` (`Warfare`, `Migrants`, `Henry VIII`, `Russia`, `Richard & John`, `Spain`, `British America`, `Mao's China`), remaining AQA/iGCSE units, **KS2 Curriculum Workbooks**, **KS1 *First History Workbook* (6 units)**, *4-Topic GCSE Mega-Omnibus* paperbacks, and Q4 boxed FBA flashcards (*Medicine* & *Weimar* 60-card decks).

### 5.3 Automated Weekly Pre-Launch Quality & Website Audit Gate (`kdp-weekly-prelaunch-qa`)

- **Schedule:** **Every Wednesday at 09:00 `Europe/London`** (4 days before each Sunday `00:00 UTC` KDP reset).
- **Dual Lookahead Window:** Automatically audits **BOTH**:
  1. **`T+4 days`** (upcoming Sunday's final pre-upload Go/No-Go gate), AND
  2. **`T+11 days`** (following Sunday's early-warning polish gate — e.g. **Wed 30 Dec 2026** automatically audits **AQA 2027 Spanish Armada & Battle of Hastings** 11 days ahead of their Sun 10 Jan 2027 launch!).
- **Read-Only Audit Coverage:** Checks unit data completeness, spec-window accuracy, copy-paste/factual errors, image existence & provenance (`verify_images.cjs`), workbook/app question parity (`audit_all_workbook_app_questions.cjs`), exam authenticity (`audit_kdp_exam_authenticity.cjs --all`), commercial rights (`audit_kdp_commercial_rights.cjs --scan-all-kdp`), security/privacy/sanitization, and live app/UI renderer files (e.g. AQA Historic Environment Studio, 8p PDF packs, audio manifests, mobile layout).
- **Output Deliverable:** Dated Go/No-Go report written to `audits/kdp_prelaunch_qa/YYYY-MM-DD_prelaunch_qa.md` with `GREEN / AMBER / RED` status per title, exact file/line findings, and a numbered fix checklist requiring user sign-off before editing prose, pushing live, or compiling paid books.

---

## 6. Commercial Growth, School Pilots, Pricing & Technical Roadmap

### 6.1 UK KDP Pricing & Royalty Math (Verified Dec 2026)

> **UK VAT Check:** Printed books in the UK are **0% zero-rated for VAT** (HMRC VAT Notice 701/10). After each paperback/hardcover goes live, inspect the Amazon.co.uk page; if 20% VAT is erroneously added, email KDP Support quoting **Notice 701/10**. *(Note: Kindle eBooks are also **0% zero-rated** in the UK since May 2020 — verify Amazon pricing display!)*

#### A. Paperbacks (`Amazon.co.uk` — 50% `< £7.99` vs 60% `>= £7.99`)
- **Formula:** `Royalty = (Rate × List Price) − Print Cost`
- **Flat Print Cost (`24–110p`, B&W):** Regular Trim (`<= 6.12×9"`) = **£1.93** · Large Trim (A4 `8.27×11.69"`) = **£2.15**
- **`111+ pages` (Regular Trim B&W):** `£0.85 + (£0.010 × pages)` *(e.g. 140p = £2.25; 180p = £2.65; 200p = £2.85)*

| Format & Pages | Print Cost | Launch Drop `£4.99` (50%) | `£6.99` (50%) | **`£7.99` (60%!)** | **`£8.99` (60%)** | `£9.99` (60%) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **A4 Blurt Book (`96–104p`)** | **£2.15** | £0.35 *(£4.30 = £0)* | £1.35 | **£2.64** | **£3.24** | £3.84 |
| **Pocket `6×9"` 500-Quiz (`110p`)** | **£1.93** | £0.57 *(£3.86 = £0)* | £1.57 | **£2.86** | **£3.46** | £4.06 |
| **Pocket `6×9"` 500-Quiz (`140p`)** | **£2.25** | £0.25 | £1.25 | **£2.54** | **£3.14** | £3.74 |

#### B. Hardcovers (`Amazon.co.uk` — Cream/White B&W, Same Cost; No KDP Expanded Distribution)
- **Regular `6×9"`:** `£4.15 + (£0.010 × pages)` · **Large `6.14×9.21"`:** `£4.15 + (£0.012 × pages)`

| Pages | `6×9"` Print | `6.14×9.21"` Print | Royalty @ `£14.99` (`6×9` / `6.14`) | Royalty @ `£16.99` (`6×9` / `6.14`) | Royalty @ `£17.99` (`6×9` / `6.14`) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **180p** | £5.95 | £6.31 | £3.04 / £2.68 | **£4.24** / £3.88 | **£4.84** / £4.48 |
| **200p** | £6.15 | £6.55 | £2.84 / £2.44 | **£4.04** / £3.64 | **£4.64** / £4.24 |
| **220p** | £6.35 | £6.79 | £2.64 / £2.20 | **£3.84** / £3.40 | **£4.44** / £4.00 |
| **250p** | £6.65 | £7.15 | £2.34 / £1.84 | **£3.54** / £3.04 | **£4.14** / £3.64 |

#### C. Kindle eBooks (`Amazon.co.uk` — 70% Tier £1.77–£12.99, **£0.10/MB** Delivery Fee)
- **Formula (70%):** `0.70 × (List Price − FileSizeMB × £0.10)` · *(35% tier has £0 delivery fee)*
- **`£3.99` Target:** `2 MB` = **£2.65** · `4 MB` = **£2.51** · `5 MB` = **£2.44** · *(vs unoptimised `25 MB` = **£1.04** — **optimisation saves £1.40/sale!**)*

### 6.2 KDP- & UK-DMCC-Compliant Teacher Pilot & Review Strategy

Under **UK Digital Markets, Competition and Consumers (DMCC) Act 2024, Schedule 20** (in force **6 April 2025**, CMA208 guidance — **direct CMA fines up to 10% of global turnover!**) AND **Amazon Community Guidelines**, **fake reviews, conditional positive reviews, and concealed incentivised reviews are strictly illegal**:

1. **48–72 Hour Launch Price Drops (Organic Verified Reviews!):** Drop new A4 paperbacks to **`£4.30–£4.99`** for the first **48–72 hours** (`£0.00–£0.35` royalty) when sharing on Facebook Home-Ed groups, HistoryStep YouTube, and teacher communities. Buyers purchase cleanly on Amazon → **Verified Purchase** badge, **100% DMCC- and Amazon-compliant**, zero incentives attached! Revert to `£7.99–£8.99` immediately after 72h.
2. **£2.15 Author Copies for Honest School Pilots (Zero Review Quid-Pro-Quo!):** Order unwatermarked **Author Copies** (`£2.15` print + UK shipping; up to `999`/order — **no Prime shipping**) for **5–10 friendly Heads of History / department pilots** to trial with Year 10–11 classes. *Crucial legal wording:* Invite **honest, optional, unrewarded feedback** — **never** ask for "5 stars" or require a review in exchange for free books! If a pilot teacher *does* choose to review a gifted copy on Amazon, tell them transparently to note *"Received a review copy from the publisher — honest opinion."* (Note: KDP *Author Copies* do **not** generate "Verified Purchase" badges.)
3. **Amazon Author Central *Editorial Reviews* (Zero Review Risk!):** Collect **short attributed teacher endorsements** (*"Cleanest active-recall spread I have seen for Weimar — Head of History, Hampshire"*) and paste them inside **Author Central (`author.amazon.co.uk` / `.com`) → Editorial Reviews** (appears *above* customer reviews; **no URLs, prices, emails, or "free" claims**; goes live in `24–72h`). Update separately per format (`Paperback`, `Hardcover`, `Kindle`).
4. **Honest Inside-Back-Cover Prompt:** Keep `bi-review` strictly neutral (*"Did this book help you feel calmer for your exam? An honest two-sentence Amazon review helps other families find independent history resources."*).
5. **Direct School Bulk Invoices (Beats Amazon Margin!):** Offer schools **class sets (`30+` copies)** direct via HistoryStep invoice using Author Copies (`£2.15 + ~£0.25/copy bulk shipping = ~£2.40 landed`): selling at **`£5.50/copy`** beats Amazon (`£7.99`) by **31%** for department budgets **while earning HistoryStep `~£3.10/copy` (+£0.46 MORE than Amazon!)**.

### 6.3 IngramSpark Timing for UK School Suppliers (**Browns Books / Peters**)

- **Wait Until Week 12 (Post-Easter Validation):** Do **not** launch on IngramSpark simultaneously with KDP Week 1. Wait until **5–10 flagship titles prove reviews, typo-free interiors, and organic conversion** on Amazon.co.uk (using **own Nielsen UK ISBNs** with `HistoryStep` imprint — free KDP ISBNs cannot transfer to IngramSpark!).
- **Discount & Returns Reality Check:**
  - Suppliers like **Browns Books** and **Peters** source via Ingram (`55%` wholesale discount required so aggregators don't flag titles "short-discounted").
  - **Math on £7.99 A4 Paperback via IngramSpark (`55%`):** `45%` retained (`£3.60`) minus `~£2.20–£2.70` print/handling = **`£0.90–£1.40` net** — workable only at **`£8.99+`**, tight at `£7.99`!
  - **Better IngramSpark Hero Products:** **`6×9"` Hardcover Treasuries (£16.99–£17.99)** and **School-Library Reference Editions (£14.99–£16.99)** — KDP Hardcovers *cannot* enter Expanded Distribution anyway, and libraries overwhelmingly buy durable hardcovers! Set `Returns: Yes – Destroy` *(only on hardcovers/proven sellers to clear wholesaler automated filters; monitor monthly because school library firm orders rarely return compared with high-street shops).*

### 6.4 Ordered Technical Build Checklist (Next Sessions)

| Step | Script / Deliverable | Scope & Hard-Fail Acceptance Gate | Effort |
| :-: | :--- | :--- | :---: |
| **1** | **`scripts/audit_kdp_commercial_rights.cjs`** *(+ register `cover_gcse_cold_war_inf_1987.jpg` + fix `callsign_archive` key read)* | **✅ DONE (25 Dec 2026)** — 8-gate pipeline live, wired into paperback & eBook compilers, Cold War cover registered (`NARA NAID 198588`), `--scan-all-kdp` passes 5/5 built books | 1 session |
| **2** | **Wire `audit_kdp_commercial_rights.cjs` into `generate_kdp_rapid_revision_book.mjs`** | **✅ HOOKED (25 Dec 2026)** — runs pre-Puppeteer alongside `audit_kdp_exam_authenticity.cjs` & writes `COMMERCIAL_RIGHTS_AUDIT.json` *(auto-append printed Picture Credits page next when recompiling)* | 0.5 session |
| **3** | **Fix Flagged Literary Companion Entries** *(approval required!)* | Replace `the_shoah` Dimbleby (d.1965) & Primo Levi (d.1987) + verify `cold_war` Truman private diary (d.1972) *only* before commercial print anthology builds (keep web untouched until approved) | 0.5 session |
| **4** | **Build & Extend `scripts/generate_kdp_ebook.mjs` + Kindle A+ Generator** | **In progress (25 Dec 2026)** — Medicine (`1.05 MB` EPUB) & Weimar (`0.83 MB` EPUB) submitted; extending `generate_kdp_ebook.mjs` + `generate_kdp_ebook_aplus_pack.mjs` to `eee` & `gcse_cold_war` for Sun 27 Dec (then `cme_new` for Sun 3 Jan) | 0.5–1 session |
| **5** | **`scripts/generate_kdp_aqa_site_book.mjs`** *(Wave 1 Wk 3 — Urgent 2027!)* | Compiles **56–64p A4 `FOR 2027 EXAMS`** Masterclass paperbacks (`£7.99`) for **Spanish Armada (2027)** & **Battle of Hastings (2027)** from existing `aqa_historic_environments/*.json` + 47 Studio audios (after Wed 30 Dec QA audit!) | 1 session |
| **6** | **`scripts/generate_kdp_mock_book.mjs`** *(Wave 2 Wk 4 — Feb Mocks!)* | Compiles **104–108p A4 Unseen Mock Paper Books** (`4` full unseen papers + Source Booklet + Grade 9 WAGOLLs + Self-Mark QR) — *Medicine* & *Weimar* first | 1–2 sessions |
| **7** | **OCR `J198` + iGCSE (`4HI1`/`0470`) + AQA `8145` Blueprints** *(Waves 2–3)* | Combined OCR P1/P2 books (`£9.99`), flagship `4HI1` & `0470` books, plus AQA Big 4 `data/rapid_recap/aqa_*.json` & `PAPER_RULES` in `audit_kdp_exam_authenticity.cjs` | 3–4 sessions |
| **8** | **`scripts/generate_kdp_ks3_year_workbook.mjs`** *(Wave 3 Wks 11–12)* | Compiles **Year 7 / Year 8 / Year 9 Complete Home-Ed Workbooks** (`104–110p`, monochrome + Parent Answer Keys + QR Read-Aloud) from 16 existing KS3 units | 1–2 sessions |
| **9** | **`scripts/generate_kdp_hardcover_treasury.mjs` & `5-Min True Stories`** | **`6×9"` Regular Trim cream-paper** gift/compendium compiler (after Step 3 Literary Companion copyright fixes + Nielsen UK 100-ISBN pack!) — pilot *5-Minute True History Stories (Ages 7–11)* & *Treasury of Ancient Worlds* | 1–2 sessions |
| **10** | **`scripts/generate_kdp_museum_companion.mjs` & `500-Quiz` / `KS2 Detective`** | Dual Print (`QR`) + Kindle (`< 5 MB` audio) Museum books (`40 Objects`, `Museum Detectives`, `40 Paintings`), *Test Your Teenager: 500 Quiz*, and *KS2 Detective & Escape* | 2 sessions |
| **11** | **Nielsen UK ISBN Block + Author Central Setup + UKIPO Trademark** | Free KDP ISBNs for Phase 1 paperbacks; buy **Nielsen UK 100-pack (`£387`)** before Hardcovers & IngramSpark; claim `author.amazon.co.uk`; **£170 UKIPO Trademark** (Classes 16 & 41) post-profit for Brand Registry | Manual |

---

### Decision Status (Updated 25 Dec 2026)
1. **ISBN Strategy — ✅ LOCKED: Free KDP ISBNs (`£0`, Expanded Distribution OFF) for Phase 1.** Buy the **Nielsen UK 100-pack (`£387`)** under the `HistoryStep` imprint once funded by ~150 A4 paperback sales / before Hardcovers & IngramSpark. Updated across all 5 KDP paperback listing sheets.
2. **Booked Post-Live KDP Tidy-Up Queue (*Medicine* & *Weimar* — synced with `.agents/task.md` `20aa8aadb`):**
   - **(a) Swap updated `"FOR EDEXCEL"` covers across all 4 formats** (`Y5KC96T5N0P`, `A28XVIZ5H9MV50`, `6DAVKY9GJGF`, `A1YUYM4PUTNVB8`) — zero ISBN change needed; all 8 KDP templates + `SKILL.md` Section 2D are already updated and committed in **`6d9fca0ba`**.
   - **(b) Upload dedicated Kindle A+ Content packs** already exported in `G:\My Drive\HistoryStep Exports\kdp\{edexcel_medicine,weimar_nazi_germany}\ebook\a_plus\` to the two live Kindle `B0…` ASINs (`4 × 970×600 px` PNGs each, separate from the Paperback A+ projects).
   - **(c) Create `HistoryStep GCSE 1-Min Knowledge & Blurt Revision Series`** on KDP Bookshelf (`+ Create new title or series`) and attach all 4 formats.
   - **(d) Cancel KDP Select within 3-day grace window** (`Manage KDP Select` → untick auto-renew / keep Wide `70%` royalty, eliminating any `historystep.co.uk` exclusivity risk) & **align AI-Generated Content disclosure** across linked Paperback/Kindle editions (`Edit eBook Content`, Images: `None`).
   - **(e) Re-export Books 3–5** (`cme_new`, `gcse_cold_war`, `eee`) with updated `FOR EDEXCEL` covers before Week 2–3 uploads.
3. **Step 1 & All Three Paper 2 Books Tightened to `92p` — ✅ DONE (25 Dec 2026):** `scripts/audit_kdp_commercial_rights.cjs` built & wired into paperback and eBook compilers; `cover_gcse_cold_war_inf_1987.jpg` registered as `NARA NAID 198588 (C44071-15A)`; **all three Paper 2 paperbacks (`gcse_cold_war`, `eee`, `cme_new`) tightened `96p → 92p`** (`6p × 2` proportional writing booklets, spine `5.262 mm`, Cold War & Elizabeth Night-Before 18-Fact Sheets on `p. 85`, zero `"Official"` strings, `FOR EDEXCEL` covers, synced `kdp_book_mock_presets.json` + `mock_review_index/` + refreshed Paperback A+ packs, stale `96p` PDFs deleted from G: Drive). Page-budget rules codified in `SKILL.md` §4 (`8p` Paper 1/3, `6p`/mock Paper 2).
4. **Book 6 (`crime_punishment`, Edexcel Paper 1 Option 10) — ✅ BUILT & VERIFIED (25 Dec 2026):** Compiled full **`98p` A4 Paperback** (`£2.15` flat print tier, spine `5.606 mm`, Whitechapel precinct schematic `p. 52`, Q2(b) Archive Matcher `p. 53`, 1,000-Year Matrix `p. 54`, Confusion Busters + SPaG bank `p. 55`, 120-Q quiz, 18 Who's Who + 15 anchor dates, 4 worked models, Unseen Paper 1 with approved Q1(b) rookeries/alleys/courts & Q5 science-and-technology policing swaps, `8p` writing booklet, 5 Grade 9 answer pages, 7-Day Countdown `p. 90`, Night-Before 18 Killer Facts Sheet `p. 91`), **Paperback A+ Pack** (`4 × 970×600` PNGs with real mobile `1-Min Recap` screenshot), **Wide Kindle EPUB3** (`1.15 MB`, `267` internal links, `120/120` Q↔A, `21` audio links, `1600×2560` cover), and **Kindle A+ Pack** (`4 × 970×600` PNGs). Live SEO slug verified as `gcse-crime-punishment-c1000-present`. Both **Wave 1 (Sun 27 Dec)** and **Wave 2 (Sun 3 Jan)** are now 100% built and ready!
