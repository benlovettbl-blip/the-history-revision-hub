# Overnight Platform Health Report — HistoryStep

> **Audit Mode:** 100% **READ-ONLY** (zero edits to `src/`, `data/`, `public/`, `scripts/`, or `package.json`; `/step-into/` skipped; `dist/` served read-only on spare port `4199` and shut down cleanly afterwards).  
> **Prepared for:** Tomorrow's independent **Morning Referee Check** (`.agents/MORNING_REFEREE_CHECK.md`).  
> **Run Timestamp:** 18–19 December 2026 (UTC).

---

# Part 1 — Plain-English Summary (For a Head of History)

## Overall Grade: 🟡 **MOSTLY GREEN — Safe for Pupils & Teachers, Small Snag List Worth Tidying**

HistoryStep is **healthy, secure, commercially neutral, and ready to teach from** across desktop and phone. Zero pages crashed, zero real images broke, zero school-name leaks appeared, and every single security, privacy, curriculum-coverage, and image-rights check passed.

There are **no emergency blockers (P0)** — just **a short, clearly ranked snag list (P1)** covering **2 small phone-lesson quirks**, **1 GCSE quiz-to-lesson gap**, and **3 visual diagrams/maps with cut-off or colliding labels**, plus a few optional polish items you can safely save for later.

---

## Real Pupil & Teacher Issues

### P0 — Blockers (Stop-Everything Issues)
- **None (0).** Every tested page loaded cleanly on both computer and phone with zero crashes, zero broken photos, zero sideways page scrolling, and zero privacy or school-name leaks.

### P1 — Worth Fixing Soon (Genuine Pupil or Teacher Impact)

1. **Phone lesson toolbar cuts off buttons and blocks sideways swiping (All KS2, KS3 & GCSE lessons on phones)**
   - **What pupils actually see:** On a standard phone screen, the dark quick-tools strip below the lesson banner cuts **“Mind Map”** in half (*“Mind M”*) and pushes **“Timeline”** and **“Map”** off the right edge. Even though the strip was meant to swipe sideways like a ribbon, a phone layout setting locks sideways scrolling shut — so pupils on phones cannot swipe across to reach **Timeline** or **Map**.
   - **Proof:** `audits/overnight_screenshots/issue_lesson_ks2_ww2__mobile.png`, `audits/overnight_screenshots/issue_lesson_ks3_medieval__mobile.png`, `audits/overnight_screenshots/issue_lesson_gcse_medicine__mobile.png`.

2. **KS2 & KS3 “Files” button still shows printable PDFs & a Teacher Guide link on pupil phones**
   - **What pupils actually see:** On GCSE lessons, the printable **Files** button is cleanly tucked away on pupil phones as intended. On **KS2 World War II** and **KS3 Medieval England**, that **Files** button stays visible on pupil phones — and tapping it reveals downloadable **Textbook PDFs**, **Workbook PDFs**, and (on KS2 WWII) a **Teacher Guide & SOW** link alongside pupil tools like Literary Companion.
   - **Proof:** `audits/overnight_screenshots/issue_lesson_ks2_ww2__mobile.png` and `audits/overnight_screenshots/issue_lesson_ks3_medieval__mobile.png`.

3. **Edexcel GCSE *Henry VIII & His Ministers* quiz answers outpace the written lesson text**
   - **What pupils actually see:** Across all 60 courses, **91%** of 11,701 quiz questions can be traced directly back to the lesson text. The one course below par is **Henry VIII & His Ministers at 73%** (174 of 240 questions traceable — **66 quiz answers** include dates, figures, or names not explicitly stated in the lesson reading, including **10 of 20 questions in Lesson 5**). Examples include England’s 1509 population (*2.3 million*), peer/gentry numbers (*50 / 5,000*), *£15,000* for the Field of the Cloth of Gold, and *Elizabeth Blount*.
   - **Next lowest (mild watch):** **KS2 Local History Detective (83%)**, **Anglo-Saxon & Norman England (85%)**, and **AQA Germany (85%)**.

4. **Two live GCSE *Medicine* maps have labels colliding with boxes or sliced by the trench line**
   - **Dr John Snow 1854 Soho Cholera map** (used inside the *Medicine* interactive timeline): The curved red text *“Snow’s Nearest-Walk Pump Boundary”* disappears behind the green Workhouse box so it reads *“REST-WALK PUMP BOUNDARY”*, and the top-left gold heading (*“Outlier Case · Hampstead”*) spills over its own box edges onto the street map.
   - **British Sector Western Front map** (used inside the *Medicine* interactive timeline): The red front-line trench slices straight through the green *“Waterlogged Flanders Clay / Gas gangrene”* label, and the map still uses an older hand-drawn coastline look compared with your newer crisp atlas maps.

*(Note: A third defective diagram — the **Roman Baths cross-section** — has severe label clashes and edge clipping, but appears to be an **unused leftover file** not currently linked to any live lesson, so it is ranked #1 to tidy or remove rather than a live pupil blocker.)*

---

## Top Visual SVG Map Fixes Worth Doing (Ranked by True Visual Impact)

Every flagged map was rendered as an image and checked by eye so false alarms were removed before ranking:

1. **Roman Baths cross-section diagram** *(unused leftover file — fix or archive)* — *“Caldarium”* collides with the dark title bar, and the bottom-right bathing path text is chopped off at *“Cold Plu”*. (`audits/overnight_screenshots/svg_maps/09_roman_baths_diagram.png`)
2. **Dr John Snow 1854 Soho Cholera map** *(live in GCSE Medicine timeline)* — *“REST-WALK PUMP BOUNDARY”* clipped behind the Workhouse box; top-left Hampstead heading spills outside its box; minor text touches along the red boundary. (`audits/overnight_screenshots/svg_maps/12_med_svg_snow_broad_street_map.png`)
3. **Western Front British Sector map** *(live in GCSE Medicine timeline)* — Red trench line cuts straight through *“Waterlogged Flanders Clay / Gas gangrene”*; older hand-drawn coastline style. (`audits/overnight_screenshots/svg_maps/15_med_svg_western_front_sector_map.png`)
4. **American West atlas & hook maps (5 files, Lessons 2–4, 7–8, 11)** — Great historical detail and respectful dual-naming overall, *but* faint background mountain/plains names (*“ROCKY MOUNTAINS”*, *“THE GREAT PLAINS”*, *“SIERRA NEVADA”*) are awkwardly sliced behind white callout cards, **and** these files are very heavy (**3.9–4.3 MB each**), slowing mobile loading on school Wi-Fi. (`02_aw_hook_kt1_trails_1835_62.png`, `05_aw_atlas_era_1_early_settlement_1835_62.png`, `06_aw_atlas_era_2_development_plains_1862_76.png`, `07_aw_hook_kt2_railroads_cattle_1862_76.png`, `08_aw_hook_kt3_conquest_1876_95.png`)
5. **First British Empire Era 4 map** — The green Indigenous nations subtitle slightly brushes the red 1763 Proclamation Line. (`10_fbe_atlas_era_4_thirteen_colonies.png`)
6. **US Civil Rights Lessons 2, 3, 4 & 5 maps** — Otherwise very crisp, *but* tiny state codes peek behind white callout cards (e.g. *“AR”* peeking behind Box 2 in Lesson 5, *“SC”* behind Box 4 in Lesson 2, *“IL”* / *“MS”* touching boxes in Lesson 3), **and** these 7 files are heavy (**1.3–2.4 MB each**). (`01_uscr_map_l3_sit_ins_freedom_rides_1960_1961.png`, `03_uscr_map_l5_freedom_summer_selma_1964_1965.png`, `04_uscr_map_l4_birmingham_march_washington_1963.png`, `13_uscr_map_l2_montgomery_little_rock_1955_1957.png`)

---

## Harmless Technical Noise You Can Safely Ignore (P2)

- **Link checker showed “1,862 broken links” — 100% false alarm on the live site:** **1,856** of those hits point to **965 PDFs** that are **all safely stored on your online cloud storage (R2)** and intentionally removed from the local folder after uploading; the other **6** point to clean web pages (like `/schools/`) that **all exist** in the built website.
- **Automated map-scanner false alarms cleared by eye:**
  - *Six-Day War (1967)* map (`11_cme_gcse_map_1967_six_day_war.png`) — completely crisp; the scanner only noticed *“SYRIA”* hidden neatly underneath a solid white label card.
  - *Henry VIII Era 2* map (`14_h8_atlas_era_2_break_with_rome_1529_36.png`) — crisp, clean, readable map of England, Calais & Cleves.
  - *US Civil Rights* `TX / OK / KS` “clipped outside frame” alerts — those are just invisible neighbouring state letters cropped naturally outside the eastern-US map edge.
  - *Water & Sanitation London Cholera* (`16_was_enq5_london_cholera_mono.png`) & *Industrialisation Protest Atlas* (`17_ind_enq4_protest_atlas_mono.png`) — intentionally blank black-and-white outline maps for pupils to annotate on paper workbooks.
  - *Spanish Armada Phase 1* (`18_armada_phase1_channel_crescent.png`) — sharp, publication-grade map with zero clashes.
- **Minor polish items worth saving for a quiet afternoon (P2):**
  - **1 leftover misnamed logo file** (`UNRWA` logo in the Middle East images folder is actually a PNG picture saved with a `.svg` file ending; not referenced in any live lesson).
  - **42 heavy map files (> 1 MB each, 84.6 MB total)** — compressing/simplifying their hidden coastline detail will make lessons feel snappier on school Wi-Fi and phones.
  - **Tiny cosmetic touches:** Right-hand *“Choose Courses”* button on the Desktop home page is slightly tight by ~8px (`issue_home__desktop.png`); small *“Paper 1 • Thematic Study”* course-card labels sit just under 10px (`9.3–9.8px`); when internet briefly flickers out, the red *“Offline Mode · Field Guide Available”* pill temporarily overlaps the top breadcrumb (`issue_museum__desktop.png`, `issue_lesson_ks2_ww2__mobile.png`).
  - **3 GCSE Middle East term alerts** (*Gush Emunim*, *DEFCON 3*, *Operation Nickel Grass*) — legitimate historical names flagged by the automated plain-English checker; check they are explained simply in context.
  - **One external icon font ping:** Some lesson loads saw a transient failure fetching Font Awesome icons from Cloudflare’s public CDN (`cdnjs`) during a brief local network blip; self-hosting that single icon font alongside your existing self-hosted text fonts would make offline/school-firewall reliability bulletproof.
  - **Automated contrast alerts cleared by eye:** The dark sidebar *“Units of Study / Switch Course”* header and lesson hero links (*“Textbook pp. 2–3”*) read clearly on screen; the checker read the outer transparent button layer instead of the visible text colour.

---

# Part 2 — Exact Technical Evidence (For Morning Referee Verification)

## 1. Automated Diagnostic Audit Matrix (13 Checks)

> **Read-Only Guard:** `scripts/audit_provenance_and_ai.cjs` unconditionally calls `generateGalleryHTML()` to write `public/master_visual_audit_gallery.html` (`line 596 / 902`). To preserve the strict read-only lock, it was executed via an in-process Node wrapper intercepting only `fs.writeFileSync` for `master_visual_audit_gallery.html` (`[READ-ONLY SKIP]`), leaving `public/master_visual_audit_gallery.html` untouched (`LastWriteTime: 18/12/2026 21:11:55`). `audit_donow_grounding.cjs` only writes with `--derive-donow` (not passed).

| # | Check Name | Exact Command | Result | Time | Key Evidence / Notes |
|---|---|---|---|---:|---|
| 1 | `audit:platform` | `node scripts/audit_platform_integrity.cjs` | **PASS (0)** | 1.4s | 60 units, 604 lessons, 2,106 plates, 1,402 sources; 0 L2/L3 dupes, 0 source dupes, 0 missing files, 0 cropping risks, 0 Do-Now self-tests. **3 language alerts** in `cme_new` (`Gush Emunim`, `DEFCON 3`, `Operation Nickel Grass`). |
| 2 | `audit:links` | `node scripts/audit_app_links.cjs` | **FAIL (1)** *(False alarm — verified below)* | 13.3s | 3,498 HTML + 413 JS files, 9,104 unique links; flagged `1,862` broken entries = **`1,856` `/pdfs/...` links (`965` unique targets)** + **`6` clean SEO route links**. Cross-check proved **`965 / 965` PDF targets exist in `data/r2_pdfs_sync_manifest.json` (`2,008` R2 keys; `0` missing everywhere)** and **`5 / 5` unique non-PDF route targets exist in `dist/`** (`/schools/`, `/ks2-ancient-egypt/`, `/interwar-dictatorships-second-world-war-1919-1945/`, `/weimar-nazi-germany/`, `/aqa-gcse-elizabethan-england-c1568-1603/`). Note: `public/pdfs/` has `1,042` local PDFs; `dist/pdfs/` does not exist because PDFs are served from R2. |
| 3 | `audit:museum-links` | `node scripts/audit_museum_links.cjs` | **PASS (0)** | 0.2s | Offline museum directory audit passed; 49 intentionally unlinked/generic archives. |
| 4 | `audit:images` | `audit_provenance_and_ai.cjs` *(same script as `audit:provenance`, write-guarded)* | **PASS (0)** | 2.1s | `5,372` media assets audited: **0** missing disk files, **0** missing DB provenance, **0** AI/synthetic artifacts, **0** commercial rights violations. |
| 5 | `audit:provenance` | `audit_provenance_and_ai.cjs` *(same script as `audit:images`, write-guarded)* | **PASS (0)** | 2.1s | Same exact run as row 4 (`public/master_visual_audit_gallery.html` write skipped). |
| 6 | `audit:quiz-traceability` | `node scripts/audit_appwide_quiz_traceability.cjs` | **PASS (0)** *(Content warning flagged)* | 1.2s | App total: **`10,692 / 11,701` (91%)**. Lowest unit: **`henry_viii_ministers` — 73% (`174/240`, `66` untraceable; `L5` has `10/20` untraceable) 🔴 NEEDS WORK**. Next lowest: `ks2_local_history_detective` 83% (`75/90`), `anglo_saxon_norman` 85% (`203/240`), `aqa_germany` 85% (`204/240`). |
| 7 | `audit:donow` | `node scripts/audit_donow_grounding.cjs` | **PASS (0)** | 1.9s | All audited units 100% narrative-grounded & Do-Now compliant. |
| 8 | `audit:spec-lock:strict` | `node scripts/audit_gcse_spec_word_lock.cjs --strict` | **PASS (0)** | 1.3s | All 30 exam-spec units checked: **`0` Narrative KT gaps \| `0` Infographic KT gaps**. |
| 9 | `audit:clutter` | `node scripts/audit_page_budget.cjs --clutter-only` | **PASS (0)** | 0.2s | `0` violations across all 17 scanned workbooks. |
| 10 | `audit:seo` | `node scripts/verify_cloudflare_and_seo.mjs` | **PASS (0)** | 2.2s | `12,329 / 20,000` files, `<25 MiB` assets, `<500 kB` JS; 58 courses, 604 lesson SEO pages, privacy/terms, 5 research-labs, 5 escape-rooms, `sitemap.xml` verified. |
| 11 | `audit:privacy` | `node scripts/audit_privacy_compliance.cjs` | **PASS (0)** | 1.6s | `/privacy`, `/terms`, `/copyright`, self-hosted `/fonts/`, footer links, zero Rankings/Club/Prize markup, zero Google Fonts/YT pings/ad trackers across 436 files, public rankings 403 block verified. |
| 12 | `audit:security` | `audit_staff_security_gate.mjs` + `test_school_config_api.mjs` (+ `audit_privacy_compliance.cjs`) | **PASS (0)** | 0.2s + 0.2s | `school_config` rejects unauth/wrong passkey/forged `digest:` headers (403); `rankingsBannerEnabled` locked false; `chess_zone.js` zero-server/zero-localStorage; all 9 multi-school API tests passed. |
| 13 | `verify_sanitization.cjs` | `node scripts/verify_sanitization.cjs` | **PASS (0)** | 31.4s | `29,936` files inspected, **`0` issues** (zero school names or banned identifiers). |

### Sample `henry_viii_ministers` Untraceable Quiz Items (from `audit_quiz_traceability`)
- **L1** (`15/20`): Q1 (`2.3` million population), Q3 (`50` noble peers and `5,000` gentry families), Q7 (Parliament’s role: `Meeting`).
- **L2** (`13/20`): Q4 (`Organising`), Q7 (missing `260,000`), Q8 (low match 3/8 words — 1523 Parliament).
- **L3** (`14/20`): Q7 (Treaty of London 3/7 words), Q8 (Tournai `600,000`), Q11 (Field of the Cloth of Gold `£15,000`).
- **L4** (`16/20`): Q3 (`Elizabeth`, `Blount`), Q4 (`Fear`), Q15 (`Roman`).
- **L5** (`10/20`): `10` untraceable questions.

---

## 2. Sequential Headless Chromium Sweep (Port `4199`, `dist/` Read-Only, 24 Checks)

- **Viewports:** Desktop `1280×800` (`dpr=1`), Mobile `390×844` (`dpr=2`, `isMobile: true`, `hasTouch: true`).
- **Routes (12):** `/`, `/schools/`, `/home-ed/`, `/?view=museum`, Lexicon Forge (`/?view=arcade&unit=edexcel_medicine&game=lexicon_forge`), Exam Trainer (`/?view=exam-trainer&unit=edexcel_medicine`), KS2 WW2 L1, KS2 Ancient Egypt L1, KS3 Medieval England L1, KS3 Great War L1, GCSE Edexcel Medicine L1, GCSE Weimar & Nazi Germany L1.
- **Global clean metrics across all 24 checks:**
  - `overflowPx`: **`0px`** on **all 24/24 checks** (zero horizontal document overflow at `390px`!).
  - `brokenImages`: **`0`** on **all 24/24 checks**.
  - `pageErrors`: **`0`** on **all 24/24 checks**.
  - `localFailed`: **`0`** on **all 24/24 checks**.
  - `hasNotFound`: **`false`** on **all 24/24 checks**.
  - `hasSchoolsLeak`: **`false`** on **all 24/24 checks**.

| Tag | Route | VP | ovf | Broken Img | Clipped Btn | Tiny Txt | Low C | Page Err | Local Fail | Ext Fail | Triage / Screenshot |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `home__desktop` | `/` | 1280×800 | 0px | 0 | 1 | 12 | 1 | 0 | 0 | 0 | **P2 minor:** `button.hh-rail-link-btn "Choose Courses"` `117px > 109px`; corner badges `9.28–9.76px`; `lowC` (`sidebar-units-header`) false positive. [`issue_home__desktop.png`](overnight_screenshots/issue_home__desktop.png) |
| `home__mobile` | `/` | 390×844 | 0px | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **Clean.** [`sanity_home__mobile.png`](overnight_screenshots/sanity_home__mobile.png) |
| `schools__desktop` | `/schools/` | 1280×800 | 0px | 0 | 0 | 0 | 1 | 0 | 0 | 0 | **Clean** (`lowC` `sidebar-units-header` false positive). |
| `schools__mobile` | `/schools/` | 390×844 | 0px | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **Clean.** [`sanity_schools__mobile.png`](overnight_screenshots/sanity_schools__mobile.png) |
| `home_ed__desktop` | `/home-ed/` | 1280×800 | 0px | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **Clean.** [`sanity_home_ed__desktop.png`](overnight_screenshots/sanity_home_ed__desktop.png) |
| `home_ed__mobile` | `/home-ed/` | 390×844 | 0px | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **Clean.** |
| `museum__desktop` | `/?view=museum` | 1280×800 | 0px | 0 | 0 | 0 | 1 | 0 | 0 | 0 | **P2 transient UI:** Red `Offline Mode · Field Guide Available` pill overlapped breadcrumb; `lowC` false positive. [`issue_museum__desktop.png`](overnight_screenshots/issue_museum__desktop.png) |
| `museum__mobile` | `/?view=museum` | 390×844 | 0px | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **Clean.** |
| `lexicon_forge__desktop` | `/?view=arcade&unit=edexcel_medicine&game=lexicon_forge` | 1280×800 | 0px | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **Clean.** [`sanity_lexicon_forge__desktop.png`](overnight_screenshots/sanity_lexicon_forge__desktop.png) |
| `lexicon_forge__mobile` | `/?view=arcade&unit=edexcel_medicine&game=lexicon_forge` | 390×844 | 0px | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **Clean.** |
| `exam_trainer__desktop` | `/?view=exam-trainer&unit=edexcel_medicine` | 1280×800 | 0px | 0 | 0 | 0 | 1 | 0 | 0 | 0 | **Clean** (`lowC` `sidebar-units-header` false positive). |
| `exam_trainer__mobile` | `/?view=exam-trainer&unit=edexcel_medicine` | 390×844 | 0px | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **Clean.** |
| `lesson_ks2_ww2__desktop` | `/?unit=ks2_ww2&lesson=1` | 1280×800 | 0px | 0 | 0 | 0 | 3 | 0 | 0 | 1 | **Clean visually** (`lowC` false positive on dark hero/sidebar; 1 transient `cdnjs` Font Awesome `fa-regular-400.woff2` `net::ERR_NETWORK_CHANGED`). |
| `lesson_ks2_ww2__mobile` | `/?unit=ks2_ww2&lesson=1` | 390×844 | 0px | 0 | 1 | 0 | 0 | 0 | 0 | 3 | **P1 REAL:** `.launchpad-tabs-group` `overflow-x: hidden !important` blocks swipe to `Timeline`; `Files` button visible exposing `Textbook PDF` + `Teacher Guide & SOW`. Also transient Offline pill + `cdnjs` font fail. [`issue_lesson_ks2_ww2__mobile.png`](overnight_screenshots/issue_lesson_ks2_ww2__mobile.png) |
| `lesson_ks2_egypt__desktop` | `/?unit=ks2_ancient_egypt&lesson=1` | 1280×800 | 0px | 0 | 0 | 0 | 3 | 0 | 0 | 0 | **Clean visually** (`lowC` false positive). |
| `lesson_ks2_egypt__mobile` | `/?unit=ks2_ancient_egypt&lesson=1` | 390×844 | 0px | 0 | 1 | 0 | 0 | 0 | 0 | 0 | **P1 REAL:** Same `.launchpad-tabs-group` `overflow-x: hidden !important` issue (`Timeline` clipped `+64px`). |
| `lesson_ks3_medieval__desktop` | `/?unit=medieval_england&lesson=1` | 1280×800 | 0px | 0 | 0 | 0 | 2 | 0 | 0 | 0 | **Clean visually** (`lowC` false positive). |
| `lesson_ks3_medieval__mobile` | `/?unit=medieval_england&lesson=1` | 390×844 | 0px | 0 | 2 | 0 | 0 | 0 | 0 | 0 | **P1 REAL:** `.launchpad-tabs-group` `overflow-x: hidden !important` (`Timeline` `+64px`, `Map` `+113px`); `Files` button visible exposing 3 PDFs. [`issue_lesson_ks3_medieval__mobile.png`](overnight_screenshots/issue_lesson_ks3_medieval__mobile.png) |
| `lesson_ks3_great_war__desktop` | `/?unit=great_war&lesson=1` | 1280×800 | 0px | 0 | 0 | 0 | 2 | 0 | 0 | 1 | **Clean visually** (`lowC` false positive; 1 transient `cdnjs` Font Awesome fail). |
| `lesson_ks3_great_war__mobile` | `/?unit=great_war&lesson=1` | 390×844 | 0px | 0 | 2 | 0 | 0 | 0 | 0 | 0 | **P1 REAL:** Same `.launchpad-tabs-group` `overflow-x: hidden !important` issue. |
| `lesson_gcse_medicine__desktop` | `/?unit=edexcel_medicine&lesson=1` | 1280×800 | 0px | 0 | 0 | 0 | 2 | 0 | 0 | 0 | **Clean visually** (`lowC` false positive). |
| `lesson_gcse_medicine__mobile` | `/?unit=edexcel_medicine&lesson=1` | 390×844 | 0px | 0 | 2 | 0 | 0 | 0 | 0 | 1 | **P1 REAL:** Same `.launchpad-tabs-group` `overflow-x: hidden !important` issue (`Timeline` `+64px`, `Map` `+113px`). `Files` properly hidden (`hh-bar-files-print-only`). 1 transient `cdnjs` font fail. [`issue_lesson_gcse_medicine__mobile.png`](overnight_screenshots/issue_lesson_gcse_medicine__mobile.png) |
| `lesson_gcse_weimar__desktop` | `/?unit=weimar_nazi_germany&lesson=1` | 1280×800 | 0px | 0 | 0 | 0 | 2 | 0 | 0 | 1 | **Clean visually** (`lowC` false positive; 1 transient `cdnjs` font fail). |
| `lesson_gcse_weimar__mobile` | `/?unit=weimar_nazi_germany&lesson=1` | 390×844 | 0px | 0 | 2 | 0 | 0 | 0 | 0 | 1 | **P1 REAL:** Same `.launchpad-tabs-group` `overflow-x: hidden !important` issue. 1 transient `cdnjs` font fail. |

### Follow-Up Mobile Root-Cause Measurements (`verify_followup.mjs`, `390×844`, `isMobilePupilMode: true`, `isStaffActive: false`)

| Lesson URL | `.launchpad-tabs-group` `overflowX` | `clientWidth` | `scrollWidth` | JS `scrollLeft=150` result | `Files` Button Class | Visible on Mobile? | Unhidden Items in Dropdown |
|---|---|---:|---:|---|---|---|---|
| `/?unit=ks2_ww2&lesson=1` | **`hidden`** | 344px | 447px | `103` | `hh-bar-btn` | **YES (`77×44px`)** | `Textbook PDF (pp. 2–3)` (`/pdfs/ks2_ww2_textbook.pdf#page=2`), `Teacher Guide & SOW` (`/units/ks2_ww2/ks2_ww2_scheme_of_work.html`), `Textbook Flipbook`, `Literary Companion`, `Lesson Quiz`, `Copy Lesson Link` |
| `/?unit=medieval_england&lesson=1` | **`hidden`** | 344px | 496px | `150` | `hh-bar-btn` | **YES (`77×32px`)** | `Textbook PDF (Page 3)`, `Workbook: pp. 2–3 (2p PDF)`, `Full Unit Workbook (PDF)`, `Textbook Flipbook`, `Literary Companion`, `Copy Lesson Link` |
| `/?unit=edexcel_medicine&lesson=1` | **`hidden`** | 344px | 496px | `150` | `hh-bar-btn hh-bar-files-print-only` | **NO (`0×0px`)** | `0` (properly hidden) |

**Exact Source Code Locations (Verified Read-Only):**
- Mobile ribbon lock: `src/engine/lesson_chrome_v2.css:826–833` sets `overflow-x: hidden !important;` with higher specificity than `src/mobile_revision_tools.css:20–32` (`overflow-x: auto !important;`), even though line `831` leaves `-webkit-overflow-scrolling: touch;`.
- Mobile `Files` button visibility: `src/engine/lesson_renderer.js:1043` applies `hh-bar-files-print-only` only when `!hasPupilStudyTools` (paired with `src/engine/lesson_chrome_v2.css:758`).

---

## 3. All-228 SVG Map Visual & `getBBox()` Collision Audit (`public/images/`)

- **Total SVGs scanned:** **`228`**
- **Overlapping `<text>` bounding boxes:** **`10`** *(9 confirmed minor-to-severe visual collisions; 1 false positive)*
- **Clipped outside `viewBox`:** **`5`** *(1 real visual clip; 4 harmless off-canvas state codes)*
- **Parse / render errors:** **`1`** *(binary PNG file saved with `.svg` extension; orphan)*
- **Small geographic-named SVGs (`< 45 KB`):** **`5`** *(2 live Medicine maps flagged above; 2 intentionally blank pupil workbook mono outline maps; 1 crisp zoomed Henry VIII Era 2 map)*
- **Oversized SVGs (`> 1 MB`):** **`42` files totalling `84.6 MB`**

### A. Parse / Binary-Mismatch Error (1)
- `public/images/cme_united_nations_relief_and_works_agency_for_palestine_refugees_in_the_near_east_logo.svg` (`32.8 KB`) — Magic bytes `89 50 4E 47 0D 0A 1A 0A` (it is a **PNG** image misnamed `.svg`). Zero hits in `data/*.json`, `src/*.js`, `src/data/`, or `public/data/`; only indexed in `scripts/master_rights_database.json`.

### B. All 10 Overlapping `<text>` Hits + Visual Triage

| File Path | Size | BBox Ovl | Clip | Usage Reference | Visual Triage (Verified via `read_file`) | Screenshot |
|---|---:|---:|---:|---|---|---|
| `public/images/roman_baths_diagram.svg` | 15.2 KB | 1 | 1 | *0 hits in `data/`, `src/`, `public/data/`, `scripts/`* | **REAL (#1):** `Caldarium` collides with dark header bar; `BATHING PATH: ... Cold Plu` clipped at right edge (`+17.6`). | [`09_roman_baths_diagram.png`](overnight_screenshots/svg_maps/09_roman_baths_diagram.png) |
| `public/images/med_svg_snow_broad_street_map.svg` | 24.7 KB | 1 | 0 | `public/data/timelines/edexcel_medicine.json` | **REAL (#2, LIVE):** Curved pump boundary text cut to `REST-WALK PUMP BOUNDARY`; Hampstead outlier title spills outside gold box. | [`12_med_svg_snow_broad_street_map.png`](overnight_screenshots/svg_maps/12_med_svg_snow_broad_street_map.png) |
| `public/images/american_west/atlas/aw_hook_kt1_trails_1835_62.svg` | 3.88 MB | 4 | 0 | `data/american_west.json` [L2, L3] | **REAL (#4, minor + heavy):** Faint `ROCKY MOUNTAINS`, `THE GREAT PLAINS`, `SIERRA NEVADA` sliced behind white cards. | [`02_aw_hook_kt1_trails_1835_62.png`](overnight_screenshots/svg_maps/02_aw_hook_kt1_trails_1835_62.png) |
| `public/images/american_west/atlas/aw_atlas_era_1_early_settlement_1835_62.svg` | 4.30 MB | 2 | 0 | `data/american_west.json` [L4], `src/aw_frontier_atlas.js` | **REAL (#4, minor + heavy):** Same faint `ROCKY MOUNTAINS` / `GREAT PLAINS` occlusion. | [`05_aw_atlas_era_1_early_settlement_1835_62.png`](overnight_screenshots/svg_maps/05_aw_atlas_era_1_early_settlement_1835_62.png) |
| `public/images/american_west/atlas/aw_atlas_era_2_development_plains_1862_76.svg` | 4.30 MB | 2 | 0 | `data/american_west.json` [L8], `src/aw_frontier_atlas.js` | **REAL (#4, minor + heavy):** Faint `ROCKY MOUNTAINS` / `THE GREAT PLAINS` occluded behind Denver/Abilene cards. | [`06_aw_atlas_era_2_development_plains_1862_76.png`](overnight_screenshots/svg_maps/06_aw_atlas_era_2_development_plains_1862_76.png) |
| `public/images/american_west/atlas/aw_hook_kt2_railroads_cattle_1862_76.svg` | 3.88 MB | 2 | 0 | `data/american_west.json` [L7] | **REAL (#4, minor + heavy):** Same faint background label occlusion. | [`07_aw_hook_kt2_railroads_cattle_1862_76.png`](overnight_screenshots/svg_maps/07_aw_hook_kt2_railroads_cattle_1862_76.png) |
| `public/images/american_west/atlas/aw_hook_kt3_conquest_1876_95.svg` | 3.88 MB | 2 | 0 | `data/american_west.json` [L11] | **REAL (#4, minor + heavy):** Same faint `ROCKY MOUNTAINS` behind Johnson County card. | [`08_aw_hook_kt3_conquest_1876_95.png`](overnight_screenshots/svg_maps/08_aw_hook_kt3_conquest_1876_95.png) |
| `public/images/ks3_fbe/atlas/fbe_atlas_era_4_thirteen_colonies.svg` | 923.0 KB | 1 | 0 | `src/fbe_empire_atlas.js` | **REAL (#5, minor):** Green Indigenous subtitle brushes red Proclamation Line (`ox=153.4`). | [`10_fbe_atlas_era_4_thirteen_colonies.png`](overnight_screenshots/svg_maps/10_fbe_atlas_era_4_thirteen_colonies.png) |
| `public/images/us_civil_rights/maps/uscr_map_l3_sit_ins_freedom_rides_1960_1961.svg` | 2.42 MB | 2 | 3 | `data/us_civil_rights.json` [L3] | **Minor (#6) + heavy:** Callout cards cover/graze faint `IL`/`MS`; `TX`/`OK`/`KS` off-canvas (invisible). | [`01_uscr_map_l3_sit_ins_freedom_rides_1960_1961.png`](overnight_screenshots/svg_maps/01_uscr_map_l3_sit_ins_freedom_rides_1960_1961.png) |
| `public/images/cme_gcse_map_1967_six_day_war.svg` | 231.6 KB | 1 | 0 | `data/cme_new.json` [L6], `src/cme_theater_map.js` | **FALSE POSITIVE:** `SYRIA` cleanly covered by solid white Golan Heights card. | [`11_cme_gcse_map_1967_six_day_war.png`](overnight_screenshots/svg_maps/11_cme_gcse_map_1967_six_day_war.png) |

### C. Remaining `viewBox`-Clipped Hits (4 Additional)
- `uscr_map_l2_montgomery_little_rock_1955_1957.svg` (`2.31 MB`, `clip=1: TX L:46.8`) — Off-canvas only; visually note `SC` sits under Box 4. [`13_uscr_map_l2_montgomery_little_rock_1955_1957.png`](overnight_screenshots/svg_maps/13_uscr_map_l2_montgomery_little_rock_1955_1957.png)
- `uscr_map_l4_birmingham_march_washington_1963.svg` (`2.30 MB`, `clip=3: TX/OK/KS`) — Off-canvas only; clean visually. [`04_uscr_map_l4_birmingham_march_washington_1963.png`](overnight_screenshots/svg_maps/04_uscr_map_l4_birmingham_march_washington_1963.png)
- `uscr_map_l5_freedom_summer_selma_1964_1965.svg` (`2.42 MB`, `clip=3: TX/OK/KS`) — Off-canvas only; visually note `AR` peeks behind top of Box 2. [`03_uscr_map_l5_freedom_summer_selma_1964_1965.png`](overnight_screenshots/svg_maps/03_uscr_map_l5_freedom_summer_selma_1964_1965.png)

### D. Visually Audited Small Maps (`< 45 KB`, `33` total SVGs `< 45 KB` incl. diagrams/icons)
- `public/images/med_svg_western_front_sector_map.svg` (`20.9 KB`, `public/data/timelines/edexcel_medicine.json`) — **REAL (#3, LIVE):** Red trench slices through `WATERLOGGED FLANDERS CLAY / Gas gangrene`; legacy hand-drawn coastline. [`15_med_svg_western_front_sector_map.png`](overnight_screenshots/svg_maps/15_med_svg_western_front_sector_map.png)
- `public/images/henry_viii_ministers/atlas/h8_atlas_era_2_break_with_rome_1529_36.svg` (`40.8 KB`, `data/henry_viii_ministers.json` [L5, L8, L9]) — **CLEAN** zoomed map. [`14_h8_atlas_era_2_break_with_rome_1529_36.png`](overnight_screenshots/svg_maps/14_h8_atlas_era_2_break_with_rome_1529_36.png)
- `public/images/water_and_sanitation/maps/was_enq5_london_cholera_mono.svg` (`2.4 KB`, `data/water_and_sanitation.json` [L5]) — **CLEAN (by design):** blank monochrome pupil workbook street outline. [`16_was_enq5_london_cholera_mono.png`](overnight_screenshots/svg_maps/16_was_enq5_london_cholera_mono.png)
- `public/images/industrialisation_and_empire/maps/ind_enq4_protest_atlas_mono.svg` (`13.8 KB`, `data/industrialisation_and_empire.json` [L4]) — **CLEAN (by design):** blank monochrome pupil workbook GB & Ireland outline. [`17_ind_enq4_protest_atlas_mono.png`](overnight_screenshots/svg_maps/17_ind_enq4_protest_atlas_mono.png)
- `public/images/aqa_elizabethan_england/armada_phase1_channel_crescent.svg` (`38.1 KB`, `data/aqa_elizabethan_england.json` [L13]) — **CLEAN:** crisp publication-grade Channel map. [`18_armada_phase1_channel_crescent.png`](overnight_screenshots/svg_maps/18_armada_phase1_channel_crescent.png)
- `public/images/ks3_fbe/atlas/fbe_atlas_era_3_jamaica_maroons.svg` (`30.6 KB`, `d3=true`, `ovl=0`, `clip=0`) — clean `d3-geo` island crop.

### E. Oversized SVGs (`> 1 MB` — `42` files, `84.6 MB` total)

**Folder Breakdown:**
| Folder | Files > 1 MB | Max Size | Combined Size |
|---|---:|---:|---:|
| `public/images/us_civil_rights` | 7 | 2.42 MB | 14.3 MB |
| `public/images/american_west` | 6 | 4.30 MB | 24.5 MB |
| `public/images/age_of_revolutions` | 4 | 2.54 MB | 9.2 MB |
| `public/images/medieval_world_connected` | 4 | 1.82 MB | 5.5 MB |
| `public/images/maos_china` | 4 | 1.09 MB | 4.4 MB |
| `public/images/anglo_saxon_norman` | 3 | 1.31 MB | 3.7 MB |
| `public/images/warfare_british_society` | 2 | 3.31 MB | 5.4 MB |
| `public/images/interwar_ww2` | 2 | 2.24 MB | 3.8 MB |
| `public/images/ks3_fbe` | 2 | 1.03 MB | 2.0 MB |
| `public/images/cold_war` | 1 | 2.29 MB | 2.3 MB |
| `public/images/first_british_empire` | 1 | 2.04 MB | 2.0 MB |
| `public/images/eee` | 1 | 1.50 MB | 1.5 MB |
| `public/images/aqa_migration_empires` | 1 | 1.30 MB | 1.3 MB |
| `public/images/aqa_power_people` | 1 | 1.28 MB | 1.3 MB |
| `public/images/migrants_britain` | 1 | 1.18 MB | 1.2 MB |
| `public/images/aqa_cold_war` | 1 | 1.15 MB | 1.1 MB |
| `public/images/russia_soviet_union` | 1 | 1.10 MB | 1.1 MB |

**Top 20 Largest SVGs:**
1. `4.30 MB` (`2,865` paths) — `public/images/american_west/atlas/aw_atlas_era_1_early_settlement_1835_62.svg`
2. `4.30 MB` (`2,868` paths) — `public/images/american_west/atlas/aw_atlas_era_2_development_plains_1862_76.svg`
3. `4.29 MB` (`2,866` paths) — `public/images/american_west/atlas/aw_atlas_era_3_conflicts_conquest_1876_95.svg`
4. `3.88 MB` (`2,865` paths) — `public/images/american_west/atlas/aw_hook_kt1_trails_1835_62.svg`
5. `3.88 MB` (`2,868` paths) — `public/images/american_west/atlas/aw_hook_kt2_railroads_cattle_1862_76.svg`
6. `3.88 MB` (`2,866` paths) — `public/images/american_west/atlas/aw_hook_kt3_conquest_1876_95.svg`
7. `3.31 MB` (`11` paths) — `public/images/warfare_british_society/atlas/wb_atlas_era_4_modern_1900_present.svg`
8. `2.54 MB` (`3` paths) — `public/images/age_of_revolutions/maps/aor_map_l6_militancy_1909_1914.svg`
9. `2.42 MB` (`53` paths) — `public/images/us_civil_rights/maps/uscr_map_l3_sit_ins_freedom_rides_1960_1961.svg`
10. `2.42 MB` (`53` paths) — `public/images/us_civil_rights/maps/uscr_map_l5_freedom_summer_selma_1964_1965.svg`
11. `2.34 MB` (`6` paths) — `public/images/age_of_revolutions/maps/aor_map_l1_fall_of_old_regime_1789.svg`
12. `2.31 MB` (`52` paths) — `public/images/us_civil_rights/maps/uscr_map_l2_montgomery_little_rock_1955_1957.svg`
13. `2.30 MB` (`53` paths) — `public/images/us_civil_rights/maps/uscr_map_l4_birmingham_march_washington_1963.svg`
14. `2.29 MB` (`2,914` paths) — `public/images/cold_war/cold_war_global_alliances_map_1980.svg`
15. `2.24 MB` (`4` paths) — `public/images/interwar_ww2/maps/iww2_map_l3_1940_survival_blitz.svg`
16. `2.17 MB` (`3` paths) — `public/images/age_of_revolutions/maps/aor_map_l5_suffrage_campaigns_britain_1866_1910.svg`
17. `2.14 MB` (`3` paths) — `public/images/age_of_revolutions/maps/aor_map_l7_war_1918_equal_vote_1928.svg`
18. `2.12 MB` (`10` paths) — `public/images/warfare_british_society/atlas/wb_atlas_era_3_industrial_1700_1900.svg`
19. `2.04 MB` (`1,382` paths) — `public/images/first_british_empire/eic_royal_charter_arms.svg`
20. `1.91 MB` (`52` paths) — `public/images/us_civil_rights/maps/uscr_map_l1_jim_crow_brown_till_1954_1955.svg`

---

## 4. Zero-Breakage Safety Lock Verification

- **Files created/modified by this audit:** **ONLY** `audits/OVERNIGHT_PLATFORM_HEALTH_REPORT.md` and `audits/overnight_screenshots/**` (`9` root PNGs + `18` `svg_maps/` PNGs = `27` proof/sanity screenshots).
- **App directories (`src/`, `data/`, `public/`, `scripts/`, `package.json`):** Zero edits made by this audit. `public/master_visual_audit_gallery.html` confirmed untouched (`13,250,161` bytes, `LastWriteTime: 18/12/2026 21:11:55`).
- **Concurrent parallel-session note (`git status` diff):** During the audit window, a separate parallel session modified `data/museum_v2_tour_hashes/*`, `data/museum_v2_tours_specs.json`, `public/audio/museum_tours/*`, `src/data/museum_v2/audio_close_looks.js`, and `scripts/generate_social_carousels.mjs`. None of those files were touched by this read-only audit.
- **Temporary server:** Port `4199` verified closed (`Zero listeners on port 4199.`); ports `4173` and `5173` untouched.
- **Forbidden actions:** Zero `npm run build`, zero `git commit`, zero `git push`, zero R2 syncs, `/step-into/` skipped completely.
