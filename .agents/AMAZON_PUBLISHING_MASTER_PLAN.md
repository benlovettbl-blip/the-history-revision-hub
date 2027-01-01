# HistoryStep Amazon Multi-Format Publishing & Copyright Master Plan

> **Updated:** 1 January 2027 — **100% Full-Colour Visual Revision Guide Strategy Locked** (B&W Exam Practice & Mock Workbooks **SHELVED**; 4 proofread-cleared, zero-bulk-order Theme C Colour Guides **LOCKED** — `edexcel_medicine 118p v9`, `gcse_cold_war 80p v6`, `cme_new 80p v13`, `weimar_nazi_germany 92p v3`; 2 Colour Guides/Sunday puts **ALL 17/17 Edexcel `1HI0` options live by Sun 28 Feb 2027**, 4 weeks before Easter; free online Mock Review Studio & 5-Ring Mind Maps act as QR bonuses; Mind Maps & Student Textbooks parked for Wave 2 / Gate 2). *(Prior: Paired-Drop lock 31 Dec; Path B + Series 3 added 27 Dec; ROI audit 25 Dec 2026.)*  
> **Scope:** Full workspace audit, commercial copyright architecture, 6-slot weekly KDP product matrix, Museum & Audio-Tour publishing line, 12-week Sunday launch calendar (aligned to May/June 2027 GCSEs), UK royalty & DMCC-compliant growth strategy, and ordered technical roadmap.  
> **Artifact Copy:** [historystep_amazon_publishing_master_plan.md](file:///C:/Users/fives/.gemini/antigravity/brain/3d369f20-3ca6-48d7-924a-19abf09e3d14/historystep_amazon_publishing_master_plan.md)

> **Five High-Impact Findings Uncovered During Today's Audit (Read First)**
> 1. **Public Domain Day 2027 Is 7 Days Away (`1 Jan 2027`):** UK `life + 70` expands from ≤1955 deaths to **≤1956 deaths** (e.g., A.A. Milne, Bertolt Brecht, Walter de la Mare); US public domain expands to **1931 publications** (and 1926 sound recordings); UK Crown Copyright published photos roll to **pre-1976**. Build `audit_kdp_commercial_rights.cjs` with dynamic calendar-year rules.
> 2. **Literary Companion Copyright Traps — `✅ RESOLVED 28 Dec 2026`:** `data/literary_companions/the_shoah.json` Story 7 (formerly Dimbleby d. 1965 / Primo Levi d. 1987) was replaced with original solemn HistoryStep prose grounded in 1945 British Army medical records + Justice Robert H. Jackson’s UK+US PD Nuremberg opening (`21 Nov 1945`, d. 1954), and `cold_war.json` Story 2 (formerly Truman’s private 1945 Potsdam diary, d. 1972) was replaced with original HistoryStep prose grounded in Potsdam Conference & declassified atomic records (`r6.mp3` & `r1.mp3` Studio re-voiced, booklets recompiled, R2 synced). *(Short `CDPA s.30(1ZA)` classroom workbook quotes inside `the_shoah` / `cold_war` Pupil Workbooks remain flagged separately before any paid commercial KDP workbook edition.)*
> 3. **Rights DB Drift & `CC BY-SA` Exposure:** Of **9,611** flattened rights entries (`84` keys), **1,557 (`16.20%`) are `CC BY-SA`/GFDL** (conflicting with Kindle DRM and risking ShareAlike contamination on paid compilations), **54 British Museum 3D-object photos** include items mislabelled simply `"Public Domain (Ancient Roman Artefact)"`, **`223` `callsign_archive` rows** use `rights_tier` instead of `rights_status`, and **`scripts/assets/kdp/cover_gcse_cold_war_inf_1987.jpg`** is missing an exact-path entry in `scripts/master_rights_database.json`.
> 4. **KDP Select / Kindle Unlimited Exclusivity Trap:** Amazon **removed the explicit "10% sample" carve-out** from KDP Select Terms. Enrolling any eBook in KDP Select / KU when matching narrative prose sits freely on `historystep.co.uk` creates **account-suspension risk**. **Default GCSE & Museum eBooks to Wide / Non-Select (still 70% royalty on £1.77–£12.99!)** and reserve KDP Select strictly for genuinely book-only editions.
> 5. **Hidden Margin Wins (`6×9"` Hardcover & `£7.99` Cliff):** Using **`6×9"` Regular Trim** instead of `6.14×9.21"` Large Trim saves **£0.36–£0.50/copy** on 180–250p hardcovers (`£4.15 + £0.010/p` vs `£0.012/p`). On A4 `96–104p` paperbacks, raising price from `£6.99` (50% tier = **£1.35**) to **`£7.99`** (60% tier = **£2.64**) adds **+£1.29 royalty on a £1.00 price rise**.
> 6. **ROI & Market Re-Ranking (25 Dec 2026 Audit):** UK GCSE History totals **306,759 entries (2025)** / **325,437 (2024)** — **Edexcel `1HI0` ~167,033 (56–57%)** and **AQA `8145` ~93,746 (31–33%)**, versus only **~1,553** for **OCR `J198`**. Accordingly, **AQA 2027 Spanish Armada & Battle of Hastings** remain our **#1 high-demand × ultra-low competition goldmine**, **AQA Big 5 move UP into Weeks 5–7**, **OCR `J198` demotes to Week 12 / post-Easter niche test**, and **all 4 standalone Museum / *Walk Through Time* eBooks are cut from pre-Easter slots** (kept strictly as free website/YouTube moat + QR bonuses inside GCSE books).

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

> **Freeze Note (All Freezes Lifted):** All 3 previously frozen KS3 units (`medieval_england`, `monarchy_religion_power`, `great_war_part2`) were **explicitly unfrozen on `26 Dec 2026`** (zero active classroom freezes). Keep Year-Group KDP books locked to completed, structurally final units so school top-up copies match page-for-page.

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
4. **Literary Companion Post-1956 Copyright Hits (`✅ RESOLVED 28 Dec 2026`):**
   - **`the_shoah` Story 7** — `✅ RESOLVED 28 Dec 2026`: replaced Richard Dimbleby / Primo Levi with original HistoryStep Bergen-Belsen narrative + Justice Robert H. Jackson’s `21 Nov 1945` Nuremberg opening (d. `1954` UK+US PD). *(Workbook short `CDPA s.30(1ZA)` classroom extracts on pp. 30–31/34 remain separate before any paid commercial KDP workbook edition.)*
   - **`cold_war` Story 2** — `✅ RESOLVED 28 Dec 2026`: replaced Harry S. Truman’s private Potsdam diary quotes with original HistoryStep Potsdam Conference & atomic intelligence micro-history. *(Workbook p. 5 short `CDPA s.30(1ZA)` extract remains separate before any paid commercial KDP workbook edition.)*
   - **`ks2_ww2`** (*The Song of Potato Pete*, Ministry of Food 1941): **SAFE** — published Crown Copyright expired in **1991**.
   - **`the_shoah`** (*Mordechai Anielewicz Final Letter*, May 1943): UK `life + 70` expired **2013** — verify US foreign/unpublished term (`2013` vs `URAA`) if distributing on `Amazon.com`.
5. **False-Positive Hygiene:** `J. Paul Getty Museum` (`3` rows) is Getty's **Open Content CC0** museum (SAFE!), *not* Getty Images stock agency. Allowlist `getty.edu` / `j. paul getty museum` while blocking `gettyimages.com`.
6. **AQA 2027 Historic Environment KDP Image Lock (Added 25 Dec 2026 Audit):**
   - **Battle of Hastings (`aqa_he_norman_2027_battle_of_hastings`):** **EXCLUDE** website Lesson 13 Source B (`public/images/aqa_norman_england/he_2027_battle_abbey_senlac_ridge.jpg`, **`CC BY-SA 4.0`**) from all paid Amazon KDP books (paperback, hardcover, and Kindle). Use **ONLY** verified Public Domain / Hub IP assets: `he_2027_battle_abbey_pd.jpg` (1865 engraving of the Victorian Abbot's Hall over Battle Abbey's ruins — qualify high-altar placement as tradition/`Battle Abbey Chronicle`), Bayeux Tapestry PD plates, Arbo Stamford Bridge PD painting, and HistoryStep Natural Earth / topographic SVG maps.
   - **Spanish Armada (`aqa_he_elizabeth_2027_spanish_armada`):** 100% PD / Hub IP cleared across the 2027 Studio and 8-page PDF pack. Use `l12_siege_of_antwerp_1585.jpg` (Jan Luyken 1679, Rijksmuseum PD) for the Flanders blockade — **never** the mislabelled `l08_banner_vroom_galleons.jpg` (1600 East Indiaman *Mauritius*).
   - **2028 / 2029 Rotating Sites Warning:** `he_2028_*` and `he_2029_*` website photographs include `CC BY-SA` files and require verified `PD`/`CC0`/`CC BY` swaps before any future paid 2028/2029 KDP books.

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
> - **Inside-Back-Cover B2B Teacher Bridge (Zero `/schools/` URLs):** Every paperback carries a quiet 2-line teacher box beneath the free audio QR: *"Teaching this unit? Class sets (30+ copies) direct at school-department rates — email `contact@historystep.co.uk`."* One £7.99 inspection purchase can convert into a **30-copy Author Copy invoice at £5.50/copy** without reviving `/schools/` subscription admin.
> - **2-Page *"5-Minute Parent Guide"*:** Add upfront in every KS2/KS3/GCSE book (*"No History Degree Needed"*) because parents — not teens — hold the Amazon Prime account.
> - **Post-Profit Milestone — UKIPO Trademark (`£170`, Classes 16 & 41):** Unlocks **Amazon Brand Registry** (Premium A+ video modules showing real-hands book flip-throughs + official HistoryStep Amazon Storefront).
> - **Phase 3 (Q4 2027 FBA Opportunity):** Print boxed 60-card decks from our **281 Duplex A5 Revision Cards** (*Medicine* & *Weimar* first) at **£9.99–£11.99** to compete directly with CGP Flashcards.

> **Critical Rule on Kindle Creation Counter + KDP Select:**
> - **Don't waste slots creating drafts early!** KDP counts *draft creation* (`2/format/week`), not just clicking Publish. Prepare PDFs/EPUBs locally on `G:\My Drive\HistoryStep Exports\kdp\` and only click *"Create New Title"* inside KDP during that title's assigned Sunday slot.
> - **Never enroll a GCSE Digital Guide in KDP Select / KU** if its chapter text appears free on `historystep.co.uk`. Publishing **Non-Select (Wide)** preserves **full 70% royalties** (`£1.77–£12.99`) *and* lets HistoryStep host free web companions legally — while enabling **direct sales / school site-licence bundles** later! Use KDP Select/KU **strictly** for **100% exclusive book-only eBooks** (e.g., bespoke compiled *500-Quiz* or unreleased *Treasury* anthologies not published verbatim on the open web).

---

## 4. ROI & Amazon UK Market Audit — Proof-Before-Scale Framework

> **Why This Replaces Standalone Museum Books:** Cold Amazon searchers do **not** type *"40 museum objects with audio links"* — and B&W print loses side-by-side to DK / Neil MacGregor full-colour museum editions. Every pre-Easter KDP slot (`Sun 27 Dec → Sun 14 Mar`) is now ranked strictly by **verified exam-entry TAM × Amazon UK competition gap**.

### 4.1 Verified UK Exam-Entry TAM & Amazon UK Competition Matrix

| Category / Product Line | Verified Annual TAM | Amazon UK Competition & Live Price Band | ROI Tier | Verdict |
| :--- | :--- | :--- | :---: | :--- |
| **Book 1 (Flagship): Theme C Full-Colour Visual Revision Guide & Active Recall Book** (`8.5" × 11"` Standard Colour, `86–128p`, `£3.17–£4.31` print) | **~167,033** Edexcel `1HI0` entries (2025) / **~175,302** (2024) | **Strong value gap:** Modern colour revision + GIS maps + Who’s Who + facing 1-Min Recall spreads + 80-Q Quiz + Fillable Timeline + **built-in Mock Exam Paper & colour-annotated Grade 8–9 worked models** + free British Studio Audio & online 5-Ring Mind Map QRs | **S (Core Flagship)** | **5/6 Big 6 BUILT (`5/5` Vision-Cleared · Classic 4 now `4/4`!):** `weimar_nazi_germany` `92p v3` (`£3.33` → `£10.99` / `£3.26` net, `weimar_colour_v3`), `cme_new` `86p v14` (`£3.17` → `£9.99` / `£2.82` or `£10.99` / `£3.42` net, `cme_colour_86p_v14`), `gcse_cold_war` `86p v7` (`£3.17` → `£9.99` / `£2.82` or `£10.99` / `£3.42` net, `cold_war_colour_86p_v7`), `edexcel_medicine` `128p v10` (`£4.31` → `£11.99` / `£2.88` net, `7.322 mm` lettered spine, `medicine_colour_128p_v10`), and **`eee` `86p v1`** (`HS-CRB-EEE-COLOUR-86P-V1`, `£3.17` → `£9.99` / `£2.82` or `£10.99` / `£3.42` net, **2-pass Batch Vision-Cleared**: P1 `$2.01` `32H/45M/22L` → P2 `$1.94` `10H/23M/14L` fixed, `8/8` hard gates + `57/57` QRs + Eyes-First QA PASS, `$0.00` TTS, `eee_colour_v1`). All 8 prior folders (`v1/v2/v12/v13/v5/v6/v8/v9`) preserved. |
| **Book 2 (Former Companion): B&W A4 Exam Practice & Unseen Mock Workbook** (`8.27" × 11.69"` A4 B&W, `96–108p`, **`£2.15` flat print!**) | Subset of **~167,033** Edexcel `1HI0` candidates (peak Jan–Apr mock & Easter buying) | **Crowded free/low-price space:** Free Edexcel past papers + mark schemes are abundant online, and Pearson/CGP own `£5.95–£6.95` vs `£8.99` B&W. Dense `7pt` opening strategy pages also hurt Amazon Look Inside. | **C (Deferred)** | **SHELVED (1 Jan 2027):** Keep the 3 unseen Medicine mocks **free on `historystep.co.uk` Mock Review Studio** as a QR bonus for Colour Guides. Revisit post-launch *only* if buyers request an airy `64–72p` (`10.5pt`) Grade 9 Model Essays + Unseen Papers companion. |
| **AQA 2027 Historic Environments** (*Spanish Armada* & *Battle of Hastings*) | **~50k–60k** combined Eliz + Norman candidates facing compulsory 16m essay *(out of 93,746 AQA 8145)* | **Ultra-low:** CGP/Oxford/Hodder do **not** print standalone annual site books; ~1 notable indie author (*Simon Boxall / The History Tutor*) targets these searches | **A (Standby Built)** | **BUILT — STANDBY FOR GATE 2** *(£7.99, 60p single-Q Q4 books on G: Drive; Wks 1–9 stay focused on Edexcel `1HI0` Full-Colour Revision Guides)* |
| **AQA `8145` Big 5** (*Germany, Inter-War, Health, Elizabethan, Norman*) | **~93,746** entries (2025) / **~100,782** (2024) = **31–33% UK market share** | **High demand:** CGP/Oxford/Hodder at **£5.99–£7.99**; **zero** 1-Min Blurt + rotating 2027 QR Site Studio | **A (Reputation-Gated)** | **DEFER → Post-Easter (Requires AQA Teacher Sign-Off Gate)** *(18 non-Edexcel stems require AQA specialist review)* |
| **Series 2: Visual Mind Maps, Timelines & Full-Colour Atlases** (`8.5" × 11"` Standard Colour, 80–108p) | **~84k–142k** per top Edexcel unit *(~65% overlap w/ Book 1 if sold per single unit)* | **Visual-learner niche:** Strong for dyslexic/ADHD/visual buyers or as a **Paper-Wide Mind Map Compendium** *(e.g. P2 Elizabeth & Cold War, 112p)* | **B (Wave 2 Niche)** | **PARKED → Wave 2 (Post-Easter)** *(interactive 5-Ring Mind Maps remain a FREE QR bonus inside Book 1; `eee` 80p prototype archived on Drive)* |
| **Series 3: 80p Full-Colour Student Textbooks** (`8.5" × 11"` Standard Colour, `£3.01` print) | **~84k–142k** per top Edexcel unit (school / Home-Ed reusable course-book lane) | **Different buyer:** Undercuts £18–£24 Hodder/Pearson textbooks by 40% WITH complete answers + free British Studio audio (zero write-in lines) | **A (Course-Book Lane)** | **PARKED PILOT** *(`eee` 80p built & ready on G: Drive for a quiet standalone test after the Core Full-Colour Revision Guide line proves conversion)* |
| **Edexcel iGCSE (`4HI1`) & Cambridge IGCSE (`0470`)** | Global + UK independent schools *(boards don't publish global totals; major international humanities cohort)* | **High price ceiling:** Zero domestic CGP guides; Hodder/CUP books sell **£12–£22** → strong **£9.99** (£3.84 royalty) margin | **A– (High Margin)** | **GATE 2 EXPANSION** *(Wks 9–11 / Post-Easter — Full-Colour Revision Guides first for `4HI1`, then `0470`)* |
| **Edexcel Classic 4 Mega-Omnibus** | Cross-sell basket for Medicine + Weimar + Elizabeth + Cold War buyers | **Low competition:** Few single-volume 4-unit revision bundles under £17 | **A– (High AOV)** | **DEFER → Post-Easter** *(after all 17/17 individual Edexcel Colour Guides are live)* |
| **OCR Ancient History (`J198`)** | **~1,553** UK entries (2025) / **1,537** (2024); Wales funding ends Aug 2026 | Zero CGP competition (only Bloomsbury textbooks + Tes PDFs), **but tiny TAM (~1% of Edexcel!)** | **C (Tiny Niche)** | **DEFER → Post-Easter** *(tiny `1,553` TAM)* |
| **KS3 Year 7–9 Workbooks** | Year-round Home-Ed & catch-up (no May exam spike) | Crowded Collins/CGP dominance at **£5.99–£7.50** (below our £7.99 60% royalty cliff) | **B– (Evergreen)** | **DEFER → Post-Easter** |
| **KS2 Activity / 5-Min True Stories** (`Ages 7–11`) | Year-round parent & Home-Ed search (*"KS2 history activity book"*) | Real B&W demand; no exam deadline | **B (Post-Easter)** | **DEFER → Wk 12 Alt / Apr+** |
| **Standalone Museum, Paintings & *Walk Through Time* eBooks** | Very low cold Amazon search intent | Dominated by DK / MacGregor full-colour print; poor B&W/E-Ink appeal + `CC BY-SA`/3D BM swap overhead | **D (Poor ROI)** | **CUT from Pre-Easter Calendar** |

> **Total Market Anchor (JCQ Official Data):** GCSE History (Full Course) recorded **306,759 entries in 2025** (**325,437 in 2024**), ranking **5th largest UK GCSE subject**. Domestic Edexcel (`1HI0`) + AQA (`8145`) together represent **~260,779 students (85–89% of the entire UK market)** — our pre-Easter focus stays ruthlessly locked on them.

### 4.2 Museum & Story Assets Repositioned (Free Moat, Not Cold Amazon Slots)

- **Keep as Free Differentiation Moat:** Our **324 Museum v2 Audio Close-Looks**, **64 Two-Voice Masterpiece Gallery stories**, **2,361 Guided Source Tours**, and **4 *Step Into* places** stay **free on `historystep.co.uk` and YouTube** — driving parent & teacher trust, organic Amazon book discovery, and unbeatable QR bonus value inside our paid GCSE books (making HistoryStep visibly richer than CGP without burning KDP slots).
- **Copyright Safeguard Summary (Still Enforced):** All museum photos entering *any* future paid book still pass `audit_kdp_commercial_rights.cjs` (2D flat PD scans OK under *THJ Systems v Sheridan*; 3D artefacts **strictly** Met/Smithsonian/Rijksmuseum/Wellcome/Getty Open Content `CC0`/`PD`/`CC BY` non-SA — **zero** British Museum `CC BY-NC-SA` 3D photos and **zero** `CC BY-SA` in paid Amazon books).
- **Only Future Paid Re-Framing Worth Testing (Post-Easter):** Reframe source/cartoon tours strictly to buyer search intent — e.g., a **GCSE History Source & Cartoon Skills Workbook** or a **KS2 History Detective Activity Book** (`Ages 7–11`), **never** a generic *"40 Objects"* or *"40 Paintings"* title.

### 4.3 Three Strict "Proof-Before-Scale" ROI Decision Gates

Every gate logs directly into [KDP_ROI_SCORECARD.md](file:///c:/Projects/historystep/audits/KDP_ROI_SCORECARD.md) on Sunday mornings before clicking *"Create New Title"*:

| Gate | Trigger Date | Metric Checked (KDP Dashboard) | Hard Decision Rule |
| :-: | :--- | :--- | :--- |
| **🚦 Gate 1** | **Mid-Jan 2027** *(Mon 11–Thu 14 Jan; after Wks 1–2 launch of the Classic 4)* | **Colour Guide Organic Conversion, Look Inside Feedback & `£9.99`/`£10.99`/`£11.99` Pricing** | Check conversion & feedback across the **Edexcel Classic 4**: **`Weimar (92p v3)`**, **`Medicine (128p v10)`**, **`Elizabeth (eee)`**, and **`Cold War (86p v7)`**. Tune pricing/covers/A+ if needed before expanding past Top 6; Kindle eBook builds remain paused/conditional unless paperback demand justifies them. |
| **🚦 Gate 2** | **Mid-Feb 2027** *(Mon 8–Thu 11 Feb; after Top 6–12 Edexcel Colour Guides live)* | **Colour Guide Velocity by Paper & Unit** (`Paper 1 / 2P / 2B / 3`) | Confirm completing the remaining 5 Edexcel options (`17/17` by `Sun 28 Feb`) and choose the **4–5 March pre-Easter bonus slots** (`Edexcel iGCSE 4HI1` Colour Guides, teacher-reviewed `AQA 8145` Colour Guides / built AQA 2027 Site Books, or a standalone test of `eee` 80p Student Textbook / Wave 2 Mind Map Compendium). |
| **🚦 Gate 3** | **Early Mar 2027** *(Mon 1–Thu 4 Mar — £0 Out-of-Pocket Cash Rule)* | **Cumulative Actual KDP Net Royalties** | **£0 personal cash spent** on Nielsen UK 100-ISBNs (`£387`), UKIPO Trademark (`£170`), paid Amazon Ads, or IngramSpark until cumulative **actual KDP net royalties cross `£400+`**. Everything scales strictly out of book profits. |

---

## 5. Prioritised 12-Week Sunday Publishing Calendar (Dec 2026 – Mar 2027)

### 5.1 Real 2027 UK Exam Calendar Anchors
- **Public Domain Day 2027:** **Friday 1 January 2027** (UK `<=1956` deaths / US `<=1931` publications!)
- **UK Easter School Holidays 2027:** **Fri 26 March – Sun 11 April 2027** *(peak Easter revision buying spike!)*
- **GCSE Paper 1 (AM):** **Thu 20 May 2027** — **BOTH** Edexcel `1HI0` (`10–13`) **AND** AQA `8145` Paper 1
- **GCSE Paper 2 (AM):** **Fri 28 May 2027** — **BOTH** Edexcel `1HI0` (`2A–2W`) **AND** AQA `8145` Paper 2
- **GCSE Paper 3 (PM):** **Wed 9 June 2027** — Edexcel `1HI0` (`30–33`)

> **Why Weeks 1–12 End on 20 March 2027:** Finishing **all 12 weeks by Sat 20 March 2027** puts our **entire flagship catalogue live 6 days BEFORE Easter holidays begin** — capturing maximum organic search indexing, teacher sharing, and parent basket-building ahead of the May/June exams!

### 5.2 11-Sunday Full-Colour Edexcel `1HI0` Rollout Schedule — Ranked by Est. UK Learner Volume (`<= 2` Paperbacks/Wk, `Sunday 00:00 UTC Reset`)

> **1 Jan 2027 Learner-Volume Reorder (100% Full-Colour Visual Revision Guides — Zero Bulk-Order Copy):** All **17 Edexcel `1HI0` options** are ordered strictly from **highest to lowest estimated UK learner volume** (based on ~167k annual Edexcel `1HI0` candidates) so the **biggest cohorts hit Amazon UK first**: **`#1 Weimar` + `#2 Medicine` on Sun 3 Jan**, then **`#3 Early Elizabethan England` (build next!) + `#4 Cold War` on Sun 10 Jan** — putting the entire **Edexcel Classic 4 live 11 weeks before Easter**. Locked **`#12 Conflict in the Middle East` (`cme_new 86p v14`)** sits at its true volume rank in Wk 6 so prime January slots go to `#1–#6`, while staying ready as an **instant zero-effort standby** if any earlier week's build runs tight. The B&W A4 Exam Practice & Unseen Mock Workbook line remains **SHELVED (1 Jan 2027)**; free online Mock Review Studio papers & interactive 5-Ring Mind Maps stay live as QR bonuses inside every Colour Guide. *(Prior 30 Dec reset: 4 earlier Dec B&W Blurt paperbacks + 4 Wide Kindles remain unpublished Drafts.)* Hardcovers stay **held** until Gate 3 (`£400+` net royalties funds the `£387` Nielsen UK 100-ISBN pack).

| Wave / Gate | Wk | Sunday Reset (UTC) | Paperback #1 — Colour Revision Guide (`8.5×11"`) | Paperback #2 — Colour Revision Guide (`8.5×11"`) | Running Live / Status |
| :--- | :-: | :--- | :--- | :--- | :--- |
| **Classic 4 (Top 2)** | **1** | **Sun 3 Jan 2027** | **`#1` Weimar & Nazi Germany (`31`)** — ~75–80% P3 (**~125k–135k**) *(**92p v3 VISION-CLEARED**, `£3.33` → `£10.99` / `£3.26` net)* | **`#2` Medicine in Britain (`11`)** — ~58–60% P1 (**~95k–100k**) *(**128p v10 VISION-CLEARED**, `£4.31` → `£11.99` / `£2.88` net)* | **2/17 Amazon Ready — Top 2 biggest units Day 1!** |
| **Classic 4 (3–4)** | **2** | **Sun 10 Jan 2027** | **`#3` Early Elizabethan England (`B4`)** — ~55–60% P2B (**~92k–100k**) *(**`86p v1` BUILT & `8/8`+`57/57` QR PASS**, `£3.17` → `£9.99` / `£2.82` or `£10.99` / `£3.42` net; optional paid Vision proofread pending)* | **`#4` Superpower Relations & Cold War (`P4`)** — ~50–55% P2P (**~84k–92k**) *(**86p v7 VISION-CLEARED**, `£3.17` → `£9.99` / `£2.82` or `£10.99` / `£3.42` net)* | **4/17 BUILT — Classic 4 `4/4` ready 11 wks pre-Easter!** |
| **🚦 GATE 1** | — | **Mid-Jan (11–14 Jan)** | **CHECK:** Conversion, Look Inside feedback & `£9.99`/`£10.99`/`£11.99` pricing across **Classic 4** | *Tune covers/A+/pricing before expanding past Top 6!* | *Log in `audits/KDP_ROI_SCORECARD.md`* |
| **Top 6 Complete** | **3** | **Sun 17 Jan 2027** | **`#5` The American West (`P3`)** — ~35–40% P2P (**~58k–67k**) *(Build Theme C)* | **`#6` Crime & Punishment (`10`)** — ~30–33% P1 (**~50k–55k**) *(Build Theme C)* | **6/17 Live — Top 6 live 10 wks pre-Easter!** |
| **Top 8** | **4** | **Sun 24 Jan 2027** | **`#7` Anglo-Saxon & Norman (`B1`)** — ~22–26% P2B (**~37k–43k**) *(Build Theme C)* | **`#8` The USA, 1954–75 (`33`)** — ~15–20% P3 (**~25k–33k**) *(Build Theme C)* | **8/17 Live!** |
| **Top 10** | **5** | **Sun 31 Jan 2027** | **`#9` Henry VIII & Ministers (`B3`)** — ~12–16% P2B (**~20k–27k**) *(Build Theme C)* | **`#10` Migrants in Britain (`13`)** — ~5–8% P1, fast-growing (**~8k–13k**) *(Build Theme C)* | **10/17 Live!** |
| **Paper 1 Complete** | **6** | **Sun 7 Feb 2027** | **`#11` Warfare & British Society (`12`)** — ~5–6% P1 (**~8k–10k**) *(Build Theme C)* | **`#12` Conflict in the Middle East (`P5`)** — ~4–6% P2P (**~7k–10k**) *(**86p v14 VISION-CLEARED**, `£3.17` → `£9.99`/`£10.99` · instant standby)* | **12/17 Live — 4/4 Paper 1 Complete!** |
| **🚦 GATE 2** | — | **Mid-Feb (8–11 Feb)** | **CHECK:** Unit velocity by Paper & Unit (`P1 / P2P / P2B / P3`) | *Confirms final 5 Edexcel + picks March bonus slots!* | *Log in `audits/KDP_ROI_SCORECARD.md`* |
| **Paper 2B Complete** | **7** | **Sun 14 Feb 2027** | **`#13` Richard I & King John (`B2`)** — ~4–6% P2B (**~7k–10k**) *(Build Theme C)* | **`#14` Russia & Soviet Union (`30`)** — ~4–5% P3 (**~7k–8k**) *(Build Theme C)* | **14/17 Live — 4/4 Paper 2B Complete!** |
| **Paper 3 Complete** | **8** | **Sun 21 Feb 2027** | **`#15` Spain & the ‘New World’ (`P1`)** — ~2–3% P2P (**~3k–5k**) *(Build Theme C)* | **`#16` Mao’s China (`32`)** — ~1–2% P3 (**~2k–3k**) *(Build Theme C)* | **16/17 Live — 4/4 Paper 3 Complete!** |
| **17/17 Milestone** | **9** | **Sun 28 Feb 2027** | **`#17` British America (`P2`)** — ~1–2% P2P (**~2k–3k**) *(Build Theme C)* | **Gate-2 Expansion Slot #1** *(data-selected)* | **`17/17` Edexcel `1HI0` Complete 4 wks pre-Easter!** |
| **🚦 GATE 3** | — | **Early Mar (1–4 Mar)** | **CHECK:** Cumulative net KDP royalties `>= £400`? | *£0 personal cash for Nielsen ISBNs / Trademark / Ads until hit!* | *Log in `audits/KDP_ROI_SCORECARD.md`* |
| **Pre-Easter Bonus** | **10–11** | **Sun 7 Mar & Sun 14 Mar 2027** | **Gate-2 Expansion Slots #2 & #3** (`Edexcel iGCSE 4HI1` Full-Colour Guides, teacher-reviewed `AQA 8145` Colour Guides / built AQA 2027 Site Books, or `eee` 80p Student Textbook / Wave 2 Mind Map test) | **Gate-2 Expansion Slots #4 & #5** *(data-selected)* | **Up to 22 Titles Live 12 days before Easter (`26 Mar`)** |

> **Kindle eBook Note:** Separate Kindle eBook builds & Kindle A+ packs remain **paused/conditional** until the Full-Colour Visual Revision Guide line proves paperback demand and ROI. **Interactive 5-Ring Mind Maps** and **unseen Mock Review Studio papers** stay live as **free QR bonuses** inside every Colour Guide (zero slot cannibalisation).

**Explicitly Cut / Parked from Pre-Easter Calendar (Protects High-ROI Slots & Reputation):**
- **CUT:** Standalone Museum / Painting / Walking eBooks (*40 Objects*, *Museum Detectives*, *40 Paintings*, *Walk Through Time*) — kept as **free website/YouTube moat + QR bonuses inside GCSE books**.
- **SHELVED (1 Jan 2027):** **B&W A4 Exam Practice & Unseen Mock Workbooks** *(free online mocks stay live inside `historystep.co.uk` Mock Review Studio as a Colour Guide QR bonus)*.
- **PARKED (Wave 2 / Post-Easter):** **Series 2 Visual Mind Maps, Timelines & Atlas** *(see **§5.5** — Visual-Learner Edition or Paper-Wide Compendium)*, **Series 3 Student Textbooks** *(`eee` 80p built on Drive for quiet standalone test)*, **AQA 2027 Armada & Hastings** *(built on Drive; standby for Gate 2)*, **Full-Course AQA `8145` Big 5** *(gated behind an **AQA Teacher Sign-Off Gate**)*, **Edexcel iGCSE `4HI1` / Cambridge IGCSE `0470`**, **OCR `J198`** *(tiny `1,553` TAM)*, **KS3 Year 7–9 "Living Textbook" Series + Paired Workbooks** (see **§5.4** below), and **KS2 Detective / 5-Min Stories**.
- **HELD FOR GATE 3 (`£400+` Net Royalties):** All Hardcovers (`£387` Nielsen UK 100-ISBN pack), IngramSpark library editions, UKIPO Trademark (`£170`), paid Amazon Ads, and Q4 2027 boxed flashcards.

### 5.3 Automated Weekly Pre-Launch Quality & Website Audit Gate (`kdp-weekly-prelaunch-qa`)

- **Schedule:** **Every Wednesday at 09:00 `Europe/London`** (4 days before each Sunday `00:00 UTC` KDP reset).
- **Dual Lookahead Window:** Automatically audits **BOTH**:
  1. **`T+4 days`** (upcoming Sunday's final pre-upload Go/No-Go gate), AND
  2. **`T+11 days`** (following Sunday's early-warning polish gate — e.g. **Wed 30 Dec 2026** automatically audits **AQA 2027 Spanish Armada & Battle of Hastings** 11 days ahead of their Sun 10 Jan 2027 launch!).
- **Read-Only Audit Coverage:** Checks unit data completeness, spec-window accuracy, copy-paste/factual errors, image existence & provenance (`verify_images.cjs`), workbook/app question parity (`audit_all_workbook_app_questions.cjs`), exam authenticity (`audit_kdp_exam_authenticity.cjs --all`), commercial rights (`audit_kdp_commercial_rights.cjs --scan-all-kdp`), security/privacy/sanitization, and live app/UI renderer files (e.g. AQA Historic Environment Studio, 8p PDF packs, audio manifests, mobile layout).
- **Output Deliverable:** Dated Go/No-Go report written to `audits/kdp_prelaunch_qa/YYYY-MM-DD_prelaunch_qa.md` with `GREEN / AMBER / RED` status per title, exact file/line findings, and a numbered fix checklist requiring user sign-off before editing prose, pushing live, or compiling paid books.

### 5.4 Post-Easter Roadmap: KS3 "Living Textbook" & Paired Workbook Series (Years 7, 8 & 9 — Target Launch: Summer 2027)

> **Strategic Positioning:** While GCSE History drives urgent pre-May cashflow (`~261k` Edexcel+AQA entries), KS3 History is compulsory across **~1.9–2.0M UK Year 7–9 pupils** plus a rapidly growing **Elective Home Education** market (**126,000** autumn 2025 census / **175,900** full-year 2024/25 in England, **~70% secondary age**, heavily SEND/EBSA-driven). With the **DfE revised National Curriculum publishing Summer 2027** (*first teaching Sept 2028*, emphasising disciplinary thinking, interpretations, diversity, and local history), building a monochrome A4 **6-book series (3 Reusable Living Textbooks + 3 Separate Consumable Workbooks)** positions HistoryStep ahead of Oxford/Hodder/Collins right before the **Aug–Sep 2027 Home-Ed wave** and **2028 school textbook budget refresh**.

#### A. Mandatory Pre-ISBN Locks & Zero-Printed-Sources Copyright Shield
- **KDP 10% Page-Count & School Top-Up Parity Lock:** NEVER publish a Year-Group book until all constituent units are **unfrozen and structurally finished** (avoiding KDP's `>10%` forced New Edition / lost reviews and ensuring schools buying 10 top-up copies match existing class sets page-for-page).
- **Zero-Printed-Sources Rule (100% Copyright-Proof Interiors):** Print **ZERO third-party primary source photographs, artefacts, or modern extracts** inside either the KS3 Textbooks or KS3 Workbooks. Every interior page stays **100% HistoryStep original IP** (narrative prose, monochrome `d3-geo` maps, timelines, Key Figures/Vocab dossiers, Thinking Labs, and quizzes), while **all full-colour primary sources, artefacts, and narrated British historian source tours live behind clean QR codes on `historystep.co.uk`**. *(Only cover artwork uses verified `PD`/`CC0` or Hub-vector assets cleared via `audit_kdp_commercial_rights.cjs`.)*
- **Pre-Launch Prerequisites:**
  1. Unfreeze & complete **`monarchy_religion_power` 5 → 7 lesson expansion** ([`monarchy_religion_power_7_lesson_blueprint.md`](file:///c:/Projects/historystep/.agents/monarchy_religion_power_7_lesson_blueprint.md)) plus finish any Phase 3 upgrades (`medieval_england`, `great_war_part2`).
  2. Cross-check final **DfE Revised KS3 National Curriculum** (Summer 2027 publication) before locking ISBNs.
  3. Enforce **strictly solemn framing** on `the_shoah` (zero playful HistoryStep copy in Year 9 books).

#### B. 3-Volume Textbook Architecture & Curriculum Gap Fixes (Reusable Capital Stock)

| Volume | Units & Curriculum Additions | Approx. Length / Print | Retail / Net Royalty (60%) |
| :--- | :--- | :---: | :---: |
| **Book 1 — Year 7 Textbook:** *Medieval & Early Modern Worlds (1066–1689)* | **4-page *"Think Like a Historian" & Pre-1066 Timeline* opener** + `medieval_england` (5L) + `medieval_world_connected` (6L) + `monarchy_religion_power` (**7L expanded!**) + `water_and_sanitation` (6L) = **24 lessons** | `~112–120p` A4 B&W (`£2.15–£2.29`) | **£9.99–£10.99** (`£3.84–£4.30`) |
| **Book 2 — Year 8 Textbook:** *Empire, Movement, Revolution & Industry (1600–1914)* | `first_british_empire` (7L — **explicit TOC & cover spotlight on Transatlantic Slavery, Resistance & Abolition!**) + `age_of_revolutions` (7L) + `industrialisation_and_empire` (5L) + `second_british_empire` (6L) + `australia` (5L) + **Optional Planned Unit: KS3 Migration to Britain (c. 43–1900, 5–6L)** *(placed in Book 2 for page-count balance & thematic fit with empire/industrial movement, handing off cleanly to Windrush/`post_war_britain` in Book 3 without overlap)* = **30–36 lessons** | `~132–156p` A4 B&W (`£2.43–£2.72`) | **£10.99–£11.99** (`£4.16–£4.47`) |
| **Book 3 — Year 9 Textbook:** *The Modern World — War, Crisis & Rights (1914–Present)* | `great_war` (6L) + `great_war_part2` (5L) + `interwar_ww2` (6L) + `the_shoah` (7L — *strictly solemn*) + `cold_war` (7L) + `post_war_britain` (6L) + `us_civil_rights` (7L) = **44 lessons** | `~164–176p` A4 B&W (`£2.82–£2.96`) | **£11.99–£12.99** (`£4.37–£4.83`) |

#### C. Textbook Layout & Predictable 2-Corner QR Architecture (Zero Mid-Paragraph QRs!)
1. **Unit Opener Page (`1p`):** *The Big Story* synopsis + **1 Hero QR** (**60-Second Opening Cinema Quick Story** + Full-Colour Museum Gallery) + **Unit Tracker & Digital Passport** (`[ ] Read in Book` · `[ ] Watched Cinema Opener` · `[ ] Listened / Read-Aloud` · `[ ] Scored 80%+ on Web Quiz`) turning each book into a zero-prep weekly Home-Ed scheme of work.
2. **Unit Orientation Spread (`2p`):** *Left:* Key Figures & Essential Vocab Dossier · *Right:* 12-Milestone Chronological Spine + Monochrome Hub-owned `d3-geo` Map.
3. **Calm Narrative Lesson Spreads (`2p` per lesson, Zero Printed Sources):** Pure high-legibility 5-stage serif prose (`Stages 1–5`) with **2 predictable corner QRs max** (never breaking reading columns mid-paragraph!):
   - **Top-Right of Left Page (`Lesson Launchpad`):** One evergreen URL (`historystep.co.uk/ks3/<unit>/l<n>`) → **Studio British Audio Read-Along** (dyslexia/EAL/SEND powerhouse, `£0` extra TTS) + **Homework Read-Aloud Literary Companion**.
   - **Bottom-Right of Right Page (`Evidence & Quiz`):** After Stage 5 → **Narrated Primary Source Tours (full colour!)** + **20-Question Self-Marking Interactive Quiz & Arcade**. *(Where a stage features a standout narrated source, use a quiet text sign-post pointing to the end-of-spread QR rather than interrupting the prose.)*
4. **End-of-Unit Retrieval Quiz (`1–2p`) + Back Matter (`8–12p`):** 25–35 recall Qs per unit, **Full Printed Answer Key** at the back (mandatory for Amazon reviews), **2-page *"How to Use This Book (No History Degree Needed)"*** opener, **Inside-Back-Cover B2B Class-Set Box** (`30+` copies @ `£6.50–£7.50` = `£105–£135` net/order), and **Companion Workbook Cross-Sell**.

#### D. Paired Separate KS3 Workbooks (Years 7, 8 & 9 — Consumable Annual Revenue & Amazon Basket Multiplier)
Keep Workbooks **100% separate** from Textbooks so schools reuse Textbooks for 5+ years while buying fresh Workbooks every September, and Home-Ed families buy `1` Textbook + `1` Workbook per child (open side-by-side with zero page-flipping):

| Companion Workbook | Pages / Print Cost | Retail / Net Royalty (60%) | B2B School Class Set (30 copies) |
| :--- | :---: | :---: | :---: |
| **Year 7 Companion Workbook** *(24 lessons + Parent Mark Guide)* | **`~76–84p`** A4 B&W (**`£2.15` flat!**) | **£8.99** (`£3.24`) | `£4.99–£5.50/copy` → **`£78–£93` net/yr** |
| **Year 8 Companion Workbook** *(30–36 lessons + Parent Mark Guide)* | **`~92–104p`** A4 B&W (**`£2.15` flat!**) | **£8.99–£9.99** (`£3.24–£3.84`) | `£4.99–£5.50/copy` → **`£78–£93` net/yr** |
| **Year 9 Companion Workbook** *(44 lessons + compact Mark Guide)* | **`~104–110p`** A4 B&W (**`£2.15` flat!**) | **£9.99** (`£3.84`) | `£4.99–£5.50/copy` → **`£78–£93` net/yr** |

- **Exact 1-to-1 Spread Mirror of the Textbook (`2p` per lesson, Zero Printed Third-Party Sources):**
  - **Left Page (Verso — Structured Cornell Note-Taking Spine):** Exact `[X.1]`–`[X.5]` 5-Stage Roadmap matching the Textbook paragraph numbers + open ruled `Key Dates & Cues | Lesson Notes` lines + bottom **Key Words Checklist**.
  - **Right Page (Recto — 100% Hub-IP Thinking Labs + QR-Anchored Source Challenges):** Blank monochrome **`d3-geo` outline maps** (route/empire/migration plotting), **Myth Refutation** exercises (debunking 3 historical myths from left-page notes), **Causation Chains, Living Graphs, Comparison Matrices, Mini-Essay Scaffolds**, AND **QR-Anchored Source Challenge Boxes** (*"Scan the QR to inspect the full-colour primary source & hear the British historian audio tour, then answer Q1–Q2 below"* — delivering authentic source analysis with **zero copyright exposure** in print!).
  - **Back Matter (`10–14p`):** Concise **Parent & Self-Mark Guide** (compiled directly from `stage_answers` + workbook mark schemes: bulleted model notes, map answers, and plain-English *"What a Strong Answer Includes"* checklists so any parent can mark in 2 minutes).

### 5.5 Series 2: Visual Mind Maps, Timelines & Full-Colour Atlas Blueprint (Option B — Pilot: Week 8, Sun 14 Feb 2027)

> **Purpose:** Launch a dedicated, visually unmistakable full-colour companion series **without** diluting Series 1's uniform A4 B&W *1-Min Knowledge & Blurt* architecture (or risking the 110p £2.15 flat print cliff). Built directly from our 72 spec-locked `data/mindmaps/<unit>.json` files. Prototype v2 (8p / 4-spread closed-book): [EEE_KT1_OptionB_v2_Complete_8p_Chapter_8.5x11.pdf](file:///c:/Projects/historystep/temp_backups/kdp_mindmap_prototype_eee/EEE_KT1_OptionB_v2_Complete_8p_Chapter_8.5x11.pdf).

#### A. Trim, Colour Tier & Spine Lock
- **Exact KDP Trim:** **`8.5" × 11"` (`215.9 × 279.4 mm`, `14 mm` mirrored inner gutters)** — **12 mm wider** across open double spreads than A4, and unlocks **KDP Standard Colour (`72–600p`) at `£0.85 + (£0.027 × pages)`**.
- **Never A4 in Colour:** Exact A4 (`8.27" × 11.69"`) forces **Premium Colour** (`£0.85 + £0.0598/p` = `£6.83` at 100p), crushing margins.
- **Spine & Billing Laws:** Keep **`>= 79p`** so spine text prints cleanly. KDP bills Standard Colour per page all-or-nothing, so colour-coded borders, tabs, and strip accents on blurt pages cost **£0 extra**.

#### B. Locked 4-Spread Closed-Book Chapter Engine (Zero Peeking — v2 Polished!)
1. **Spread 1 — Key Topic Reference Pair (`2p` per Key Topic):** *Left:* Full-colour vertical timeline (`8` dated milestones + accurate causal `↓` links). *Right:* Full-colour `d3-geo` Natural Earth `1:10m` geopolitical atlas + **2 verified PD/CC0 museum plates** *(integrated right inside every Key Topic instead of bolted to the back).*
2. **Spread 2 — Turn Page → Closed-Book KT Recall (`2p` per Key Topic, Zero Peeking!):** *Left:* Vertical timeline blurt (`8.5 mm` lines, `2` dashed `DATE?` reverse-recall pills, clean dashed `↓` arrows with zero repeated grey filler text, and **`2–3` short write-on `LINK →` causal hinge blanks** on real causal turns). *Right:* **100% blank Natural Earth `d3-geo` outline map** (zero modern borders/dots/labels) + 4 numbered map-labelling & geopolitical causation tasks.
3. **Spread 3 — Zoomed 5-Ring Colour Mind Map (`2p` per Sub-Topic):** **Asymmetric split centre shield** across the `14 mm` spine gutter (*Left:* Sub-Topic Title & Date | *Right:* Big Enquiry Question — zero duplicated title across the fold!), `~11.1 pt` headings / `~9.0 pt` Grade 9 facts (`data/mindmaps/<unit>.json`), **zero exam-tariff pills (`Q1/12m/16m`)**, **zero redundant header legend pills**, and **adaptive event-count spread layouts**:
   - **2-event sub-topics (`8` cards):** Symmetrical `4 + 4` left/right cards + full-colour `d3-geo` map or PD/CC0 museum plate below.
   - **3-event sub-topics (`12` cards):** `8` cards Left + `4` cards Top-Right + **2 full-colour PD/CC0 archival plates & compact 4-figure strip** Bottom-Right *(replaces repeated text bullets!)*.
   - **4-event sub-topics (`16` cards):** Symmetrical `8 + 8` left/right cards (`2` events/page), shifting chronology/debate onto the KT Atlas spread.
   - **5-event sub-topics (`gcse_cold_war`, `cme_new`):** Compact 2-column grouping or split across two facing sheets so zero cards shrink below legible print height.
4. **Spread 4 — Turn Page → Pure Open `9.0 mm` Blurt + Upside-Down Cue Bank + Synoptic Judgement (`2p` per Sub-Topic):** 100% empty open write-on boxes (discreet outer `☐` checkbox, zero internal filler), a subtle **upside-down bottom-margin Cue Bank** (*"Stuck? Flip upside-down"* — breaks Grade 4–6 blank-page freeze without cluttering boxes!), and an 8-line Synoptic Judgement box linking two colour branches.

#### C. Realistic Unit Page-Count, Pricing Scaling & Live `data/mindmaps/*.json` Readiness

| Unit Tier (Edexcel `1HI0`) | Page Budget Recipe | Total Pages | KDP Print (`£0.85 + £0.027/p`) | Target UK Retail & 60% Net Royalty |
| :--- | :--- | :---: | :---: | :--- |
| **Paper 2 (`12` sub-topics)** — *Elizabeth, Am West, A-S & Norman* | `4p` front + `12p` closed-book KT timelines & atlases (`3×4p`) + `48p` maps/blurts + `10p` synoptic webs/plates + `6p` back | **`80p`** | **£3.01** | **£8.99 (`£2.38`)** / **£9.49 (`£2.68`)** |
| **Paper 3 (`16` sub-topics)** — *Weimar & Nazi Germany* | `4p` front + `16p` closed-book KT timelines & atlases (`4×4p`) + `64p` maps/blurts + `6p` synoptic webs/plates + `6p` back | **`96p`** | **£3.44** | **£9.49 (`£2.25`)** / **£9.99 (`£2.55`)** |
| **Paper 1 (`16–18` sub-topics)** — *Medicine / Crime* | `20p` closed-book KT timelines & atlases (`5×4p`) + `64p` grouped maps/blurts + `14p` Historic Env colour maps/plates + `10p` front/back | **`108p`** | **£3.77** | **£9.99 (`£2.22`)** / **£10.49 (`£2.52`)** |

> **Live `data/mindmaps/*.json` Readiness Audit (Verified 27 Dec 2026):**
> - **Ready for Week 8 Pilot:** `weimar_nazi_germany` (`16` STs / `180` cards, `EvsPerST: 2:4, 3:11, 4:1`), `edexcel_medicine` (`17` STs / `192` cards, `2:6, 3:8, 4:3`), and `eee` (`12` STs / `131` cards, `2:3, 3:8, 4:1`).
> - **9-ST / 5-Event Units (Need `5`-Event Handler + Expanded Atlas Pages):** `gcse_cold_war` (`9` STs / `144` cards, `3:1, 4:7, 5:1`) and `cme_new` (`9` STs / `140` cards, `3:2, 4:6, 5:1`) — pad colour atlas/museum-plate spreads cleanly to stay **`>= 80p`** (`>= 79p` spine minimum).
> - **Enrichment Prerequisite:** `crime_punishment` (`14` STs / `60` cards, `2:13, 4:1` — only `2` cards/event) must be enriched to ~120+ leaf cards before becoming a Series 2 volume.

#### D. Strict Zero-Overlap Boundary vs. Series 1
- **EXCLUDED from Series 2 (stays strictly in Series 1 A4 B&W):** Zero 1-Min Recap cards, zero 120-Q quiz banks, zero unseen mock papers, and zero worked essay models.
- **EXCLUSIVE to Series 2:** Closed-book 4-page KT timeline + colour atlas/blank-map openers, zoomed 5-ring colour mind maps with asymmetric split shields, verified PD/CC0 museum plates, upside-down cue banks, and open `9.0 mm` blurt/judgement spreads.
- **Commercial Rights Gate:** Every map, plate, and cover passes `scripts/audit_kdp_commercial_rights.cjs` (`0` `CC BY-SA`, `0` BM 3D `CC BY-NC-SA`, clean `9pt` plain-English front cover caption with zero `"Public Domain"` label).

#### E. `55 lb` KDP Standard Colour Physical Print Safeguards
- **Softened Solid Bars:** Standard Colour prints on uncoated `~80–90 gsm` (`55 lb`) white stock. Use softened heritage slate/navy (`#1e293b` / `#1e3a8a`) rather than heavy pure-black bars to prevent reverse-page ink ghosting.
- **Pen-Friendly Pupil Guidance:** Include a calm footer / Page 2 note: ***"Best with ballpoint pen or pencil — avoid felt-tips"*** (wet markers bleed through to the colour mind map printed on the reverse sheet).
- **Physical Proof Gate:** Always order and inspect a **physical KDP Printed Proof Copy (`~£3`)** of Pilot #1 before clicking Publish!

---

## 6. Commercial Growth, School Pilots, Pricing & Technical Roadmap

### 6.1 UK KDP Pricing & Royalty Math (Verified Dec 2026)

> **UK VAT Check:** Printed books in the UK are **0% zero-rated for VAT** (HMRC VAT Notice 701/10). After each paperback/hardcover goes live, inspect the Amazon.co.uk page; if 20% VAT is erroneously added, email KDP Support quoting **Notice 701/10**. *(Note: Kindle eBooks are also **0% zero-rated** in the UK since May 2020 — verify Amazon pricing display!)*

#### A. Paperbacks (`Amazon.co.uk` — 50% `< £7.99` vs 60% `>= £7.99`)
- **Formula:** `Royalty = (Rate × List Price) − Print Cost`
- **Flat Print Cost (`24–110p`, B&W):** Regular Trim (`<= 6.12×9"`) = **£1.93** · Large Trim (A4 `8.27×11.69"`) = **£2.15**
- **`111+ pages` (Regular Trim B&W):** `£0.85 + (£0.010 × pages)` *(e.g. 140p = £2.25; 180p = £2.65; 200p = £2.85)*
- **`8.5" × 11"` Standard Colour (`72–600p`, Series 2 only):** `£0.85 + (£0.027 × pages)` *(never A4 in colour!)*

| Format & Pages | Print Cost | Launch Drop `£4.99` (50%) | `£6.99` (50%) | **`£7.99` (60%!)** | **`£8.99` (60%)** | `£9.99` (60%) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **A4 Blurt Book (`96–104p`)** | **£2.15** | £0.35 *(£4.30 = £0)* | £1.35 | **£2.64** | **£3.24** | £3.84 |
| **Pocket `6×9"` 500-Quiz (`110p`)** | **£1.93** | £0.57 *(£3.86 = £0)* | £1.57 | **£2.86** | **£3.46** | £4.06 |
| **Pocket `6×9"` 500-Quiz (`140p`)** | **£2.25** | £0.25 | £1.25 | **£2.54** | **£3.14** | £3.74 |

| Series 2 `8.5" × 11"` Standard Colour | Print Cost | **`£8.99` (60%)** | **`£9.49` (60%)** | **`£9.99` (60%)** | **`£10.49` (60%)** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Series 2 Colour Atlas (`80p`, Paper 2)** | **£3.01** | **£2.38** | **£2.68** | £2.98 | £3.28 |
| **Series 2 Colour Atlas (`96p`, Paper 3)** | **£3.44** | £1.95 | **£2.25** | **£2.55** | £2.85 |
| **Series 2 Colour Atlas (`108p`, Paper 1)** | **£3.77** | £1.62 | £1.92 | **£2.22** | **£2.52** |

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
5. **Direct School Bulk Invoices (Beats Amazon Margin!):** Offer schools **class sets (`30+` copies)** direct via HistoryStep invoice using Author Copies (`£2.15 + ~£0.25/copy bulk shipping = ~£2.40 landed`): selling at **`£5.50/copy`** beats Amazon (`£7.99`) by **31%** for department budgets **while earning HistoryStep `~£3.10/copy` (`~£93` net profit per 30-copy school order — +£0.46/copy MORE than Amazon!)**. Log orders in [KDP_ROI_SCORECARD.md](file:///c:/Projects/historystep/audits/KDP_ROI_SCORECARD.md).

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
| **4** | **Build & Extend `scripts/generate_kdp_ebook.mjs` + Kindle A+ Generator** *(PAUSED / STANDBY — Gate 1)* | **Paused/conditional** until Full-Colour Revision Guide paperback demand proves out (`generate_kdp_ebook.mjs` & `generate_kdp_ebook_aplus_pack.mjs` retained for future use) | 0.5–1 session |
| **5** | **`scripts/generate_kdp_aqa_site_book.mjs`** *(STANDBY — Gate 2)* | Compiles **56–64p A4 `FOR 2027 EXAMS`** Masterclass paperbacks (`£7.99`) for **Spanish Armada (2027)** & **Battle of Hastings (2027)** — both built on G: Drive, held on standby while Wks 1–9 ship Edexcel `1HI0` Colour Guides | Built / Standby |
| **5b** | **Port `scripts/generate_student_textbook.mjs` KDP Export to `8.5" × 11"` Standard Colour** *(STANDBY — Gate 2)* | **`eee` 80p Student Textbook** built on G: Drive (`£3.01` print → `£4.18` net @ `£11.99`); held for a quiet standalone test after Core Colour Guides prove conversion | Built / Standby |
| **6a** | **`scripts/generate_kdp_colour_revision_blurt_book.mjs`** *(**ACTIVE PRIORITY — 100% Focus!**)* | Scale locked **Theme C `v5`** engine (`8.5" × 11"` Standard Colour, zero bulk-order copy, `$0.00` TTS reusing voiced source tours & Who’s Who dossiers, `32/32` KDP gates + optional Gemini Vision Proofread) across the remaining **13/17 Edexcel `1HI0` units in strict learner-volume order**: **`eee` FIRST (Wk 2 — completes Classic 4 by 10 Jan!), then `american_west` & `crime_punishment` (Wk 3)**, followed by Wks 4–9 through `#17 british_america` (`17/17` live by `Sun 28 Feb`) | ~1–2 units / session |
| **6b** | **`scripts/generate_kdp_mock_book.mjs`** *(**SHELVED 1 Jan 2027**)* | Initial `abb9d136f` engine & `edexcel_medicine` config retained in git history, **further paperback builds SHELVED** (free online past papers + Pearson/CGP `£5.95–£6.95` price compression + dense `7pt` opening pages hurting Look Inside). Unseen Medicine mocks (`kdp_book_mock_1..3`) stay free inside `historystep.co.uk` Mock Review Studio. | Shelved (revisit only if Colour Guide buyers ask for an airy `64–72p` `10.5pt` edition) |
| **7** | **OCR `J198` + iGCSE (`4HI1`/`0470`) + AQA `8145` Blueprints** *(Gate 2 / Post-Easter)* | Combined OCR P1/P2 books (`£9.99`), flagship `4HI1` & `0470` Full-Colour Guides, plus AQA Big 4 `data/rapid_recap/aqa_*.json` & `PAPER_RULES` in `audit_kdp_exam_authenticity.cjs` | 3–4 sessions |
| **7b** | **`scripts/generate_kdp_visual_atlas.mjs`** *(PARKED — Wave 2 / Post-Easter)* | Exact `8.5" × 11"` Standard Colour Mind Map compiler (`eee` 80p prototype archived on Drive): **4-spread closed-book v2 engine** kept parked while interactive 5-Ring Mind Maps run as a free QR bonus inside Colour Guides | Parked (Wave 2) |
| **8** | **`scripts/generate_kdp_ks3_year_textbook.mjs` & `generate_kdp_ks3_year_workbook.mjs`** *(Post-Easter Summer 2027)* | Compiles the **6-book KS3 Series** (see **§5.4**: **3 Year 7/8/9 "Living Textbooks"** + **3 Separate Paired Workbooks** `<= 110p` @ `£2.15` flat print; **Zero-Printed-Sources Copyright Shield** — 100% HistoryStep IP prose/`d3-geo` maps/Thinking Labs + 2-corner Cinema/Read-Aloud/QR Source Challenge hubs + Unit Trackers + Parent Mark Guides + solemn `the_shoah` lock — strictly *after* Phase 3 freeze lift + `monarchy_religion_power` 7L expansion + Summer 2027 DfE NC check!) | 2–3 sessions |
| **9** | **`scripts/generate_kdp_hardcover_treasury.mjs` & `5-Min True Stories`** | **`6×9"` Regular Trim cream-paper** gift/compendium compiler (after Step 3 Literary Companion copyright fixes + Nielsen UK 100-ISBN pack!) — pilot *5-Minute True History Stories (Ages 7–11)* & *Treasury of Ancient Worlds* | 1–2 sessions |
| **10** | **`scripts/generate_kdp_museum_companion.mjs` & `500-Quiz` / `KS2 Detective`** | Dual Print (`QR`) + Kindle (`< 5 MB` audio) Museum books (`40 Objects`, `Museum Detectives`, `40 Paintings`), *Test Your Teenager: 500 Quiz*, and *KS2 Detective & Escape* | 2 sessions |
| **11** | **Nielsen UK ISBN Block + Author Central Setup + UKIPO Trademark** | Free KDP ISBNs for Phase 1 paperbacks; buy **Nielsen UK 100-pack (`£387`)** before Hardcovers & IngramSpark; claim `author.amazon.co.uk`; **£170 UKIPO Trademark** (Classes 16 & 41) post-profit for Brand Registry | Manual |

---

### Decision Status (Updated 1 Jan 2027)
1. **ISBN Strategy — ✅ LOCKED: Free KDP ISBNs (`£0`, Expanded Distribution OFF) for Phase 1.** Buy the **Nielsen UK 100-pack (`£387`)** under the `HistoryStep` imprint once funded by ~150 A4 paperback sales / before Hardcovers & IngramSpark. Updated across all 5 KDP paperback listing sheets.
2. **Booked Post-Live KDP Tidy-Up Queue (*Medicine* & *Weimar* — synced with `.agents/task.md` `20aa8aadb`):**
   - **(a) Swap updated `"FOR EDEXCEL"` covers across all 4 formats** (`Y5KC96T5N0P`, `A28XVIZ5H9MV50`, `6DAVKY9GJGF`, `A1YUYM4PUTNVB8`) — zero ISBN change needed; all 8 KDP templates + `SKILL.md` Section 2D are already updated and committed in **`6d9fca0ba`**.
   - **(b) Upload dedicated Kindle A+ Content packs** already exported in `G:\My Drive\HistoryStep Exports\kdp\{edexcel_medicine,weimar_nazi_germany}\ebook\a_plus\` to the two live Kindle `B0…` ASINs (`4 × 970×600 px` PNGs each, separate from the Paperback A+ projects).
   - **(c) Create `HistoryStep GCSE 1-Min Knowledge & Blurt Revision Series`** on KDP Bookshelf (`+ Create new title or series`) and attach all 4 formats.
   - **(d) Cancel KDP Select within 3-day grace window** (`Manage KDP Select` → untick auto-renew / keep Wide `70%` royalty, eliminating any `historystep.co.uk` exclusivity risk) & **align AI-Generated Content disclosure** across linked Paperback/Kindle editions (`Edit eBook Content`, Images: `None`).
   - **(e) Re-export Books 3–5** (`cme_new`, `gcse_cold_war`, `eee`) with updated `FOR EDEXCEL` covers before Week 2–3 uploads.
3. **Step 1 & All Three Paper 2 Books Tightened to `92p` — ✅ DONE (25 Dec 2026):** `scripts/audit_kdp_commercial_rights.cjs` built & wired into paperback and eBook compilers; `cover_gcse_cold_war_inf_1987.jpg` registered as `NARA NAID 198588 (C44071-15A)`; **all three Paper 2 paperbacks (`gcse_cold_war`, `eee`, `cme_new`) tightened `96p → 92p`** (`6p × 2` proportional writing booklets, spine `5.262 mm`, Cold War & Elizabeth Night-Before 18-Fact Sheets on `p. 85`, zero `"Official"` strings, `FOR EDEXCEL` covers, synced `kdp_book_mock_presets.json` + `mock_review_index/` + refreshed Paperback A+ packs, stale `96p` PDFs deleted from G: Drive). Page-budget rules codified in `SKILL.md` §4 (`8p` Paper 1/3, `6p`/mock Paper 2).
4. **Book 6 (`crime_punishment`, Edexcel Paper 1 Option 10) — ✅ BUILT & VERIFIED (25 Dec 2026):** Compiled full **`98p` A4 Paperback** (`£2.15` flat print tier, spine `5.606 mm`, Whitechapel precinct schematic `p. 52`, Q2(b) Archive Matcher `p. 53`, 1,000-Year Matrix `p. 54`, Confusion Busters + SPaG bank `p. 55`, 120-Q quiz, 18 Who's Who + 15 anchor dates, 4 worked models, Unseen Paper 1 with approved Q1(b) rookeries/alleys/courts & Q5 science-and-technology policing swaps, `8p` writing booklet, 5 Grade 9 answer pages, 7-Day Countdown `p. 90`, Night-Before 18 Killer Facts Sheet `p. 91`), **Paperback A+ Pack** (`4 × 970×600` PNGs with real mobile `1-Min Recap` screenshot), **Wide Kindle EPUB3** (`1.15 MB`, `267` internal links, `120/120` Q↔A, `21` audio links, `1600×2560` cover), and **Kindle A+ Pack** (`4 × 970×600` PNGs). Live SEO slug verified as `gcse-crime-punishment-c1000-present`. Both **Wave 1 (Sun 27 Dec)** and **Wave 2 (Sun 3 Jan)** are now 100% built and ready!
5. **ROI & Amazon UK Market Audit — ✅ LOCKED (25 Dec 2026):** Re-ranked the 12-week calendar using verified JCQ 2024–25 entry counts (**Edexcel ~167k**, **AQA ~94k** vs **OCR `J198` ~1,553**), promoted **AQA Big 5 to Weeks 5–7**, kept **AQA 2027 Spanish Armada & Battle of Hastings** at **Week 3**, demoted **OCR `J198`** to Week 12 / post-Easter test, **cut all 4 standalone Museum / *Walk Through Time* eBooks** from pre-Easter slots, added **3 Proof-Before-Scale ROI Gates** (`Mid-Jan PB vs Kindle`, `Late-Jan AQA vs Edexcel`, `£400+ cash-funded spend lock`), created [KDP_ROI_SCORECARD.md](file:///c:/Projects/historystep/audits/KDP_ROI_SCORECARD.md), and **mandated the Inside-Back-Cover B2B Class-Set Box (`30+` copies @ `£5.50` = `~£93` net/order, using `contact@historystep.co.uk` only — never `/schools/`) + Companion-Paper Cross-Sell Grid** on every book from Book 7 onward.
6. **Series 2 (`Option B` v2 Visual Mind Maps, Timelines & Full-Colour Atlases) — ✅ SCHEDULED (27 Dec 2026):** Preserves Series 1 (A4 B&W) 100% uniform without mind maps inside it. Under **Path B** (item 7 below), Series 2 becomes **Conditional Week 7 (`Sun 7 Feb 2027`)** — launched only if Gate 2 shows buyers prefer Mind Maps over Series 3 Colour Textbooks. Enforces the locked **4-spread closed-book v2 architecture (§5.5)** (zero-peeking page turns, blank `d3-geo` recall maps, asymmetric split shields, PD/CC0 plates replacing repeated bullets, upside-down cue banks, `2/3/4/5`-event handling, softened `55 lb` paper ink bars + physical proof copy gate) with strict zero overlap vs Series 1.
7. **Path B Locked + Series 3 Colour Student Textbook Pilot — ✅ LOCKED (27 Dec 2026):** *(Historical milestone; superseded for Wks 1–6 launch sequencing by Item 8 below.)* Protects teaching-brand credibility by keeping weeks focused on Edexcel `1HI0` & `4HI1`. **Full-course AQA `8145` Big 5** (18 non-Edexcel question stems) stay deferred to Post-Easter behind an **AQA Teacher Sign-Off Gate**.
8. **Edexcel Paired-Drop 2-Book Core Strategy — ✅ LOCKED (31 Dec 2026):**
   - **Core Edexcel Amazon Duo (Zero Self-Cannibalisation):** Pair every unit’s **Theme C Full-Colour Visual Revision Guide & Active Recall Book** (`8.5" × 11"` Standard Colour, `80–118p`, `£3.01–£4.04` print → `£9.99–£10.99`) with a matching **B&W A4 Exam Practice & Unseen Mock Workbook** (`96–108p`, **`£2.15` flat print** → `£8.99` / **`£3.24` net**) launched on the **SAME Sunday** (`2` paperbacks/wk cap) to capture first-30-day *"Frequently Bought Together"* basket formation (`£5.79–£6.22` net profit/pair), single-checkout proof QA, and Day-1 A+ cross-linking.
   - **6-Sunday Edexcel Rollout (`Sun 3 Jan → Sun 7 Feb 2027`):** `Wk 1` **Medicine** (`118p v6` LOCKED + build Workbook) → `Wk 2` **Cold War** (`80p v3` LOCKED + build Workbook) → `Wk 3` **Weimar** → `Wk 4` **Elizabeth** *(Classic 4 complete!)* → `Wk 5` **Crime & Punishment** → `Wk 6` **Middle East** (`80p v10` LOCKED + build Workbook — all 6 flagship duos / 12 books live 7 wks before Easter).
   - **Mind Maps & Prior Formats Re-Scoped:** **Interactive 5-Ring Mind Maps** remain a **free QR bonus** inside every Book 1 Colour Revision Guide now; standalone **Series 2 Mind Map** books (`eee` 80p prototype archived on Drive) are **parked for Wave 2** (Visual-Learner Edition or Paper-Wide Compendium — zero Book 1 overlap). **Old December B&W Blurt books** (`0/8` public after 30 Dec reset) are **retired and harvested** for their audited unseen mocks & Grade 8–9 models inside `generate_kdp_mock_book.mjs`. **AQA 2027 Armada & Hastings** + **`eee` 80p Student Textbook** stay built on standby for Gate 2 (`Mid-Feb`). Kindle eBook builds remain paused/conditional until Paperback Duo demand proves out.
9. **100% Full-Colour Visual Revision Guide Strategy & B&W Mock Line Shelved — ✅ LOCKED (1 Jan 2027):**
   - **Strategic Decision:** Shelve the separate B&W A4 Exam Practice & Unseen Mock Workbook line (`HS-EMP-MED-BW-96P-V1` and future unit configs) and put **100% of KDP build energy and weekly slots** into the **Full-Colour Visual Revision Guide & Active Recall Book** series (`Theme C v5`, `8.5" × 11"` Standard Colour, zero bulk-order copy), where HistoryStep holds a defensible non-downloadable moat (full-colour visuals, custom GIS maps, Active Recall spreads, Paper 3/exam masterclasses, and British narrated audio QRs).
   - **5 Locked/Built Guides Ready (Wks 1–2 — Classic 4 now `4/4`!):** **`edexcel_medicine`** (`128p v10`, `£4.31` → `£11.99`/`£2.88` net, Vision-Cleared), **`gcse_cold_war`** (`86p v7`, `£3.17` → `£9.99`/`£2.82` net, Vision-Cleared), **`weimar_nazi_germany`** (`92p v3`, `£3.33` → `£10.99`/`£3.26` net, Vision-Cleared), **`cme_new`** (`86p v14`, `£3.17` → `£9.99`/`£2.82` net, Vision-Cleared), and **`eee`** (`86p v1`, `HS-CRB-EEE-COLOUR-86P-V1`, `£3.17` → `£9.99`/`£2.82` or `£10.99`/`£3.42` net, **2-pass Batch Vision-Cleared**: P1 `$2.01` `32H/45M/22L` → P2 `$1.94` `10H/23M/14L` fixed, `8/8` hard gates + `57/57` QRs + Eyes-First PNG QA PASS, `$0.00` TTS).
   - **17/17 Edexcel `1HI0` Learner-Volume Rollout (`2/wk`, `Sun 3 Jan → Sun 28 Feb 2027`):** Ranked strictly from highest to lowest estimated UK learner volume: **`Wk 1` `#1 Weimar (v3 VISION-CLEARED)` + `#2 Medicine (v10 VISION-CLEARED)`** → **`Wk 2` `#3 eee (86p v1 VISION-CLEARED)` + `#4 Cold War (v7 VISION-CLEARED)`** *(Classic 4 `4/4` ready for `10 Jan`!)* → **`Wk 3` `#5 American West` + `#6 Crime & Punishment`** → `Wks 4–9` `#7 Anglo-Saxon & Norman` through **`#17 British America`** by `Sun 28 Feb` (4 wks before Easter; locked **`#12 cme_new 86p v14`** sits at its true rank in Wk 6 and acts as an instant zero-effort standby if any earlier build runs tight). Wks 10–11 (`Sun 7 & 14 Mar`) hold Gate-2 expansion slots (`Edexcel iGCSE 4HI1`, teacher-reviewed `AQA 8145` / built 2027 Site Books, or `eee` Textbook / Wave 2 Mind Map test).
   - **Rationale & Free Bonus Assets:** Past papers and mark schemes are already free online, Pearson/CGP dominate B&W workbooks at `£5.95–£6.95` (vs `£8.99`), and dense `6.6–7.3pt` strategy boxes hurt Amazon Look Inside. The 3 unseen Medicine mocks (`kdp_book_mock_1..3`) stay live and **free on `historystep.co.uk` Mock Review Studio** alongside interactive **5-Ring Mind Maps** as QR bonuses inside every Colour Guide. Uncommitted gap-fill edits were reverted (`abb9d136f` remains in git history). Revisit post-launch *only* if buyer feedback justifies an airy `64–72p` (`10.5pt`) Grade 9 Model Essays + Unseen Papers companion.
