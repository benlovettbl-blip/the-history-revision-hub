# HistoryStep KDP Pre-Launch Quality & Website Audit — 30 December 2026

> **Automation:** `KDP Weekly Pre-Launch Quality & Website Audit` (`kdp-weekly-prelaunch-qa`)  
> **Audit Date:** Wednesday 30 December 2026 (`09:00 UTC` · `git HEAD`: `dfcaccba5`)  
> **Public Domain Rollover Alert:** **Friday 1 January 2027 (T+2 days)** — `audit_kdp_commercial_rights.cjs` dynamic cutoffs automatically advance from `UK <= 1955 / US <= 1930 / Crown < 1976` to **`UK <= 1956 / US <= 1931 / Crown < 1976`**.  
> **Mode:** **100% Read-Only** — zero Studio-voiced prose modified, zero pushes to `origin main`, zero paid books compiled.

---

## 1. Executive Go / No-Go Matrix (`T+4` & `T+11` Windows)

*Source of truth:* [`.agents/AMAZON_PUBLISHING_MASTER_PLAN.md`](file:///c:/Projects/historystep/.agents/AMAZON_PUBLISHING_MASTER_PLAN.md) (§5.2, updated 27 Dec 2026 — Path B) cross-checked against [`.agents/task.md`](file:///c:/Projects/historystep/.agents/task.md).

| Launch Window | Title / Slot (`G:\My Drive\HistoryStep Exports\kdp\`) | Format(s) | Status | Headline Go / No-Go Verdict |
| :--- | :--- | :--- | :---: | :--- |
| **T+4 · Sun 3 Jan 2027** *(Wk 2 · PB #1)* | **Edx P1/10 Crime & Punishment (`crime_punishment`)** — *1-Min Knowledge & Blurt* | `98p` A4 PB + `1.16 MB` Wide EPUB3 + PB/Kindle A+ | **AMBER** | **Almost upload-ready — 1 freshness check.** All PDF/EPUB/rights/exam gates `PASS` (`0` errors, `0` `[publishedLock]` warnings, `98p` exact, `109/109` exact DB hits, `0` `CC BY-SA` in KDP book). **Needs:** confirm/refresh `a_plus\` & `ebook\a_plus\` PNGs (dated **`27 Dec 19:37–19:38`**) after the **`29 Dec 17:42`** Editorial V2 back-cover rebuild (`ba999ea46`). |
| **T+4 · Sun 3 Jan 2027** *(Wk 2 · PB #2)* | **Series 3 Pilot #1: Edx Early Elizabethan England 80p Colour Student Textbook (`eee_student_textbook_80p`)** | `80p` `8.5"×11"` Std Colour PB + Wrap Cover (`£11.99` / `£4.18` net) | **AMBER** | **Clean art & exact `80p` `8.5×11` build, 4 pre-upload hygiene fixes before ordering proof.** `29/29` hardcoded/curated images `ALLOW` (`PD`/`CC0`/Crown Expired, `0` `CC BY-SA`, `0` 3D traps). **Needs sign-off on:** (1) `historystep.co.uk/schools` printed `3×` + QR + upload sheet (conflicts with Master Plan §2.1/§6.4 "zero `/schools/` URLs" rule); (2) stale `"92p KDP"` cross-sell copy (`4×` — live `eee` KDP book is now `94p`); (3) vague AI-disclosure string in `KDP_UPLOAD_SHEET_EEE_TEXTBOOK.md:17`; (4) no `COMMERCIAL_RIGHTS_AUDIT.json` or `a_plus\` pack in export folder. |
| **T+4 Tracker Drift** *(Note Only)* | **`cme_new` *(Conflict in the Middle East)*** | `96p` A4 PB + `0.63 MB` Wide EPUB3 + A+ | **AMBER (Schedule Drift)** | **`.agents/task.md:11` still lists `cme_new` for Sun 3 Jan**, whereas **Master Plan §5.2 (`line 278`) moved `cme_new` to Wk 10 (`Sun 28 Feb 2027`)** and **shows `92p`** while G: Drive holds **`96p` (`29 Dec 17:42`)**. Also carries `3` June 2026 `[publishedLock]` recency warnings, `2` rights-DB normaliser strings, and `27 Dec` A+ PNGs. |
| **T+11 · Sun 10 Jan 2027** *(Wk 3 · PB #1)* | **AQA 2027 Spanish Armada (`aqa_he_elizabeth_2027_spanish_armada`)** — *16-Mark Masterclass* | `60p` A4 PB + Cover + `62p` Teacher Copy + A+ | **GREEN** | **All KDP & media checks `PASS`.** Fresh **`29 Dec 21:07–21:10`** export (`60p` exact, `COMMERCIAL_RIGHTS_AUDIT.json` PASS, `16/16` HE JSON imgs exact/PD/CC0/Hub IP, `0` `CC BY-SA`, `0` exam errors/warnings, `9/9` tour MP3s + `7/7` new Blurt MP3s + `8p` PDF synced on R2). *(Parent unit gate `audit_aqa_elizabethan_england_gates.cjs` exits `1` only because R2-offloaded `2028_kenilworth_castle_pack.pdf` isn't on local disk.)* |
| **T+11 · Sun 10 Jan 2027** *(Wk 3 · PB #2)* | **AQA 2027 Battle of Hastings (`aqa_he_norman_2027_battle_of_hastings`)** — *16-Mark Masterclass* | `60p` A4 PB + Cover + `62p` Teacher Copy + A+ | **AMBER** | **Book & HE Studio are clean (`25 Dec` blockers all resolved!), 1 parent-unit mirror drift.** Fresh **`29 Dec 21:08–21:10`** export (`60p` exact, `COMMERCIAL_RIGHTS_AUDIT.json` PASS, `16/16` HE JSON imgs exact/PD/Hub IP, `0` `CC BY-SA`, `0` missing Inspector feedback, `6` explained cards in `sandbox[2]`, `190` north / `250` south consistent, `10/10` tour + `7/7` Blurt MP3s + `8p` PDF on R2). **Hold `AMBER` until:** `data/aqa_norman_england.json` ↔ `public/data/units/aqa_norman_england.json` mirror mismatch (`181 KB`) is reconciled (`audit_aqa_norman_england_gates.cjs` EXIT 1). |

---

## 2. Automated Gate Summary (All Read-Only, 30 Dec 2026)

| Gate / Command | Result | Key Metrics / Notes |
| :--- | :---: | :--- |
| `node scripts/verify_images.cjs --unit=crime_punishment` | **PASS (`0`)** | 0 broken, 0 AI, 0 placeholders, 0 intra-lesson dupes |
| `node scripts/verify_images.cjs --unit=eee` | **PASS (`0`)** | 0 broken, 0 AI, 0 placeholders, 0 intra-lesson dupes |
| `node scripts/verify_images.cjs --unit=aqa_elizabethan_england` | **PASS (`0`)** | 0 broken, 0 AI, 0 placeholders, 0 intra-lesson dupes |
| `node scripts/verify_images.cjs --unit=aqa_norman_england` | **PASS (`0`)** | 0 broken, 0 AI, 0 placeholders, 0 intra-lesson dupes |
| `node scripts/verify_images.cjs --unit=cme_new` | **PASS (`0`)** | 0 broken, 0 AI, 0 placeholders, 0 intra-lesson dupes |
| `node scripts/audit_aqa_elizabethan_england_gates.cjs` | **EXIT `1`** | Gates 1–10 PASS (`0` spec gaps, `65/65` stages, `60/60` Qs, `3/3` HE JSONs, `39` tours, `13/13` Cinema). Fails at `line 224` — `public/pdfs/aqa_elizabethan_england/aqa_he_elizabeth_2028_kenilworth_castle_pack.pdf` absent locally (confirmed **present on R2**). |
| `node scripts/audit_aqa_norman_england_gates.cjs` | **EXIT `1`** | Gates 1–10 PASS (`0` spec gaps, `65/65` stages, `60/60` Qs, `3/3` HE JSONs, `"fiscal"` fixed!). Fails at `line 217` — mirror mismatch `data/aqa_norman_england.json` vs `public/data/units/aqa_norman_england.json`. *(Also Gate 6 printed `Scanned 0 lessons across units.`)* |
| `node scripts/audit_all_workbook_app_questions.cjs` | **PASS (`0`)** | **`761/761`** printed workbook exam stems matched across **`145` workbooks / `84` units** |
| `node scripts/audit_kdp_exam_authenticity.cjs --all` | **PASS (`0`)** | **`8/8`** books passed (`0` errors). `crime_punishment`, `armada`, `hastings`: `0` warnings. `[publishedLock]` recency warnings on `cme_new` (`3` June 2026), `gcse_cold_war` (`2` June 2026), `eee` (`1` June 2026), `edexcel_medicine` (`2`), `weimar_nazi_germany` (`1`). |
| `node scripts/audit_kdp_commercial_rights.cjs --scan-all-kdp` | **PASS (`0`)** | **`6/6`** books passed (`0` errors, `0` warnings). **Coverage gap:** skips `eee_student_textbook_80p`, `armada`, and `hastings` (`scripts/audit_kdp_commercial_rights.cjs:711-714` imports only `generate_kdp_rapid_revision_book.mjs` `BOOK_META`). |
| `node scripts/audit_kdp_commercial_rights.cjs --audit-db` | **PASS (`0`)** | `9,968` entries: `0` NC/ND/s.32; `4` `STOCK_AGENCY_BLOCKED` reported (0 matched inside `units[]` for target 5 units); `1,650` `CC BY-SA` (`16.55%`) across web corpus; `40` `UNRECOGNISED_LICENSE`. |
| `node scripts/audit_kdp_commercial_rights.cjs --scan-literary --report-only` | **PASS (`0`)** | **`0`** commercial-anthology blocks across `35` literary companion files (confirms 28 Dec `the_shoah` & `cold_war` fixes held!). |
| `npm run audit:security` | **PASS (`0`)** | Staff auth gate, `9/9` `school_config` API tests, UK GDPR/PECR/zero-ping compliance (`538` files), historian attribution (`43` mark schemes) ALL PASS. |
| `node scripts/verify_sanitization.cjs` | **PASS (`0`)** | **`21,459` files inspected, `0` issues.** |

---

## 3. Detailed Findings — Exact File Paths, Lines & Evidence

### A. `eee_student_textbook_80p` (T+4 · Sun 3 Jan 2027 — Series 3 Pilot)
- **PDF Integrity (`pdf-parse`):**
  - `HistoryStep-EEE-Student-Textbook-KDP-Interior-80p-8.5x11.pdf` (`19.34 MB`, `29 Dec 11:58`): **`80` pages exact**, `0` `hinge`, `0` `"Official Edexcel"`, `0` school identifiers, `0` `historyrevisionhub`, `notEndorsed=true`.
  - `HistoryStep-EEE-Student-Textbook-KDP-Wrap-Cover-80p-8.5x11.pdf` (`1.77 MB`, `29 Dec 11:58`): **`1` page exact**, `notEndorsed=true`.
- **Rights Cross-Check:** All **`29` unique hardcoded/curated images** (`13` `curatedFigures` in [`scripts/lib/textbook_config_eee.mjs`](file:///c:/Projects/historystep/scripts/lib/textbook_config_eee.mjs#L30-L43) + cover/banners/portraits in [`scripts/generate_student_textbook.mjs`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs)) returned **`ALLOW`** (`OK_PD` / `OK_CC0` / `OK_CROWN_EXPIRED`), **`0` `CC BY-SA`**, **`0` `3D_TRAP`**, **`0` unregistered**. *(Note: Chapter 11 uses `l08_banner_vroom_galleons.jpg` — Dutch East Indiaman `Mauritius`, c. 1600, Rijksmuseum CC0 1.0 — cleanly captioned in `data/eee.json` as ocean-going galleons rather than Spanish Armada.)*
- **Concrete Issues Found:**
  1. **`/schools/` URL policy drift (`3` printed hits + `1` QR + upload sheet):** [`scripts/generate_student_textbook.mjs`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L1885) (`p.79` Schools strip + QR `p79-schools` at line `3465`), [line `1943`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L1943), [line `2024`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L2024) (`p.80` Colophon), [line `2308`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L2308) (**Wrap Cover**), and [line `2430`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L2430) (`KDP_UPLOAD_SHEET_EEE_TEXTBOOK.md:40`). Route `/schools/` *does* exist live (`src/schools_showcase.js`), so links will not 404 — however Master Plan §2.1 (`line 194`) & §6.4 (`line 469`) mandate **`contact@historystep.co.uk` only, zero `/schools/` URLs** on paid KDP books. Decide whether to strip `/schools/` to match Series 1 or formally carve out an exception for Series 3 Textbooks.
  2. **Stale `"92p KDP"` companion reference (`4` places):** [`scripts/generate_student_textbook.mjs`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L1868), [`L1943`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L1943), [`L2022`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L2022), and [`L2308`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L2308) still describe the companion Blurt book as **`92p`**, whereas the rebuilt file in `G:\My Drive\HistoryStep Exports\kdp\eee\` is **`94p`** (`HistoryStep-GCSE-Early-Elizabethan-England-KDP-Interior-94p.pdf`, `29 Dec 17:12` — verify whether live Wave 1 Amazon listing `B0HXXYDWBC` is `92p` or `94p` before updating!).
  3. **Vague AI-disclosure wording:** [`KDP_UPLOAD_SHEET_EEE_TEXTBOOK.md`](file:///G:/My%20Drive/HistoryStep%20Exports/kdp/eee_student_textbook_80p/KDP_UPLOAD_SHEET_EEE_TEXTBOOK.md#L17) (source: [`scripts/generate_student_textbook.mjs:2407`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L2407)) reads `"Text: Yes/assisted (review per KDP declaration)"` instead of the standardized listing text (`"Yes — Texts: Some sections, with extensive editing (Gemini); Images: None; Translations: None"`).
  4. **Missing `COMMERCIAL_RIGHTS_AUDIT.json` & `a_plus\` pack:** Unlike the other 8 KDP folders, `eee_student_textbook_80p\` has no emitted `COMMERCIAL_RIGHTS_AUDIT.json` and no `a_plus\` PNG modules yet.

### B. `crime_punishment` (T+4 · Sun 3 Jan 2027 — Series 1 PB + Kindle)
- **Data & Spec Completeness:** `20` lessons, `100` blocks, `100` stages, `400` quiz Qs, `100` sources, `140` vocab, `21` rapid recaps + card backs, `mock_review_index` present, `spec_unit_registry.json` mapped to `paper1_10_crime_punishment.json` (`5` sections, Code `10`).
- **R2 Sync:** `21/21` rapid-recap MP3s synced, `56/56` local PDFs synced (`76` total on R2).
- **Rights:** `109/109` unit JSON images have **exact** rows in `scripts/master_rights_database.json` (`0` unregistered, `0` otherBlock, `0` 3dTrap; `22` `CC BY-SA` in wider web unit / `50` in DB bucket). Inside the **98p KDP book** (`COMMERCIAL_RIGHTS_AUDIT.json` & `ebook/COPYRIGHT_AUDIT_REPORT.json`, both `29 Dec 17:41–17:42`): **`3/3` PASS** (Rowlandson & Pugin 1808 PD, Doré 1872 PD, Tenniel/Punch 1888 CC0).
- **PDF & EPUB Verification:** `Interior-98p.pdf` (`98p`, `10.42 MB`, `29 Dec 17:42`), `Cover-98p.pdf` (`1p`, `2.24 MB`), `Kindle-Digital-Guide.epub` (`1.16 MB`), `Kindle-Cover-1600x2560.jpg` (`0.73 MB`). `0` `/schools/`, `0` `hinge`, `0` `"Official"`, `0` school identifiers, `notEndorsed=true`.
- **Minor Freshness Item:** `a_plus\` (`27 Dec 19:37`) and `ebook\a_plus\` (`27 Dec 19:38`) predate the `29 Dec 17:42` Editorial V2 back-cover rebuild (`ba999ea46`). Refresh only if any A+ module renders the back cover (`04_aplus_comparison_series_970x600.png` etc.).

### C. AQA 2027 Spanish Armada & Battle of Hastings (T+11 · Sun 10 Jan 2027)
- **Exports (`29 Dec 21:07–21:10`, fresh post-`ba999ea46`):**
  - `aqa_he_elizabeth_2027_spanish_armada\`: `Interior-60p.pdf` (`60p`, `7.57 MB`), `Cover-60p.pdf` (`1p`, `1.79 MB`), `Teacher-Review-Copy-62p.pdf` (`9.93 MB`), `COMMERCIAL_RIGHTS_AUDIT.json` (`PASS`), `a_plus\` (`29 Dec 21:10`), `KDP_UPLOAD_LISTING_SHEET.md`.
  - `aqa_he_norman_2027_battle_of_hastings\`: `Interior-60p.pdf` (`60p`, `8.33 MB`), `Cover-60p.pdf` (`1p`, `1.94 MB`), `Teacher-Review-Copy-62p.pdf` (`11.00 MB`), `COMMERCIAL_RIGHTS_AUDIT.json` (`PASS`), `a_plus\` (`29 Dec 21:10`), `KDP_UPLOAD_LISTING_SHEET.md`.
  - Zero `/schools/`, zero `hinge`, zero `"Official"`, zero school identifiers, `notEndorsed=true` on all 4 KDP PDFs.
- **Prior 25 Dec Blockers Verified Resolved:**
  - `HE_armada_2027`: `16/16` exact rights DB hits, `0` unreg, `0` `CC BY-SA`, `0` missing wrong-option feedback (`5` missions), `6` cards in `essay_sandbox.statements[2]`.
  - `HE_hastings_2027`: `16/16` exact rights DB hits, `0` unreg, `0` `CC BY-SA`, `0` missing wrong-option feedback (`5` missions), `6` cards in `essay_sandbox.statements[2]`, **`190 miles` (north) / `250 miles` (south) fully consistent** (`4` north / `7` south refs).
- **R2 Sync (incl. Last Night's `57449ec13` Blurt Audio!):**
  - `9/9` Armada tour MP3s + **`7/7` Armada 1-Min Blurt MP3s** + `aqa_he_elizabeth_2027_spanish_armada_pack.pdf` **confirmed in R2 manifests**.
  - `10/10` Hastings tour MP3s + **`7/7` Hastings 1-Min Blurt MP3s** + `aqa_he_norman_2027_battle_of_hastings_pack.pdf` **confirmed in R2 manifests**.
  - All 4 future rotating PDFs (`2028_kenilworth_castle_pack.pdf`, `2029_burghleys_almshouses_pack.pdf`, `2028_white_tower_pack.pdf`, `2029_castle_acre_priory_pack.pdf`) are **confirmed in `data/r2_pdfs_sync_manifest.json`** (only absent locally).
- **Parent-Unit Issues (Non-Book Website/Gate Hygiene):**
  1. **`data/aqa_norman_england.json` (`1,436,279 B`) ≠ `public/data/units/aqa_norman_england.json` (`1,255,041 B`):** 5 diverging keys — `homepage_background` (`56B` vs `50B`), `mock_exams` (`852B` vs `1,040B`), `key_individuals` (`17,055B` vs `17,090B`), `lessons` (`1,166,916B` vs `1,009,321B`), `cover_image_position` (`12B` vs `0B`). Causes `audit_aqa_norman_england_gates.cjs:217` EXIT `1`.
  2. **`audit_aqa_elizabethan_england_gates.cjs:224`:** Requires local presence of R2-offloaded `2028_kenilworth_castle_pack.pdf` (`2029_burghleys_almshouses_pack.pdf` would fail next).
  3. **`audit_aqa_norman_england_gates.cjs` Gate 6:** Prints `Scanned 0 lessons across units.` (silent no-op in the vocab parity sub-call).
  4. **Wider parent-unit DB notes (NOT inside the 2027 KDP books):** `aqa_elizabethan_england` has `16` `CC BY-SA` web imgs + 1 false-positive 3D-trap regex on `l07_norwich_guildhall_tudor.jpg`; `aqa_norman_england` has `45` `CC BY-SA` DB entries + 2 genuine 3D-object flags (`ki_harold_godwinson.jpg` coin & `l08_fuller_brooch.jpg`).

### D. Website / App Renderer Inspection
- **[`src/aqa_historic_environment.js`](file:///c:/Projects/historystep/src/aqa_historic_environment.js#L267-L279):** Confirmed `manualZoom: null` and `autoZoom: false` are properly initialized (25 Dec `scale(undefined)` / `NaN` zoom bug stays fixed!). Also confirmed `1-Min Blurt (7)` button (`L1437-1448`), `Full Audio Guide` (`L1450-1462`), `canAccessUnitPdfs` gating on `8-Page PDF` (`L1463-1469`), and `60-Q Book Recall` sub-mode (`L1478-1496`).
- **[`src/engine/home_renderer.js`](file:///c:/Projects/historystep/src/engine/home_renderer.js#L194-L259):** `renderAqaHistoricEnvironmentHubBanner` cleanly resolves `pdf2027Url` via `resolvePdfUrl('/pdfs/' + unitId + '/' + site2027.siteId + '_pack.pdf')` and highlights `2027 · Live Exam`.

### E. Rights DB & Tooling Drift (Non-Blocking for Wks 2–3)
- **`cme_new` `UNRECOGNISED_LICENSE` (`2` entries in `master_rights_database.json`):**
  1. `/images/cme_gcse_map_1978_operation_litani.svg` (`"Original Hub Intellectual Property (100% Commercial Clearance)"`) — safe Hub IP, normalise wording so classifier matches `OK_HUB_IP`.
  2. `/images/cme_arafat_strasbourg_1988.jpg` (`"European Parliament Open Reuse Licence..."`) — add explicit normaliser rule.
  3. False-positive `3D_TRAP` regex on `cme_l3_s4_port_said_armour_iwm_1956.jpg` (photograph of tanks, triggered by `"Imperial War Museums"`).
- **`cme_new` / `eee` / `task.md` Tracker Drift:**
  - [`.agents/task.md:11`](file:///c:/Projects/historystep/.agents/task.md#L11) says `cme_new` launches `Sun 3 Jan`; [`.agents/AMAZON_PUBLISHING_MASTER_PLAN.md:278`](file:///c:/Projects/historystep/.agents/AMAZON_PUBLISHING_MASTER_PLAN.md#L278) puts `cme_new` at `Wk 10 (Sun 28 Feb)` and says `92p`, while G: Drive holds `96p`.
  - [`.agents/AMAZON_PUBLISHING_MASTER_PLAN.md:267`](file:///c:/Projects/historystep/.agents/AMAZON_PUBLISHING_MASTER_PLAN.md#L267) says `eee` Blurt is `92p`, while G: Drive holds `94p` (`29 Dec 17:12`).
- **`eee_visual_atlas\` extra folder on G: Drive:** Holds `HistoryStep-GCSE-Early-Elizabethan-England-Visual-Atlas-80p.pdf` (`11.88 MB`, `80p`, `29 Dec 11:57`, `0` `/schools/`). Leave parked unless Gate 2 selects Series 2 in Late Jan.
- **`audit_kdp_commercial_rights.cjs --scan-all-kdp` (`line 711-714`):** Does not include Series 3 (`eee_student_textbook_80p`) or AQA 2027 site compilers (`armada`, `hastings`).

---

## 4. Numbered Pre-Upload Fix Checklist (Awaiting User Approval)

1. **[T+4 · Decision — `eee_student_textbook_80p` `/schools/` URL]** Choose: **(a)** replace `historystep.co.uk/schools` + `p79-schools` QR with `contact@historystep.co.uk` across [`scripts/generate_student_textbook.mjs`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L1885) (`L1885`, `L1943`, `L2024`, `L2308`, `L2430`, `L3465`) to match Master Plan §2.1/§6.4, **OR** **(b)** explicitly allow `/schools/` on reusable Series 3 Textbooks only (update Master Plan §2.1).
2. **[T+4 · Quick Copy Fix — `eee_student_textbook_80p`]** Confirm whether live Wave 1 `eee` paperback (`B0HXXYDWBC`) is `92p` or `94p`; update [`scripts/generate_student_textbook.mjs`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L1868) (`L1868`, `L1943`, `L2022`, `L2308`) and standardize the AI-disclosure line at [`L2407`](file:///c:/Projects/historystep/scripts/generate_student_textbook.mjs#L2407), then re-export `eee_student_textbook_80p` (with `COMMERCIAL_RIGHTS_AUDIT.json`) before ordering the KDP proof.
3. **[T+4 · Optional — `crime_punishment` A+ Refresh]** Confirm whether `a_plus\` / `ebook\a_plus\` PNGs (`27 Dec`) show the old back cover; re-run `generate_kdp_aplus_pack.mjs` only if visibly outdated after `ba999ea46`.
4. **[T+4 · Sync Trackers — 2 mins]** Update [`.agents/task.md:11`](file:///c:/Projects/historystep/.agents/task.md#L11) from `(cme_new, crime_punishment)` to `(crime_punishment, eee 80p Colour Student Textbook)` and update Master Plan §5.2 page counts (`eee`: `92p → 94p` if applicable; `cme_new`: `92p → 96p`).
5. **[T+11 · `aqa_norman_england` Mirror Reconciliation]** Diff and sync `data/aqa_norman_england.json` ↔ `public/data/units/aqa_norman_england.json` (`181 KB` gap across 5 keys) — verify whether `public/` holds stale pre-expansion data before running `sync_unit.cjs aqa_norman_england` (so `audit_aqa_norman_england_gates.cjs` returns `EXIT 0`).
6. **[T+11 · Gate Hygiene]** Update `audit_aqa_elizabethan_england_gates.cjs:224` (and Norman equivalent) to check `data/r2_pdfs_sync_manifest.json` when offloaded `2028`/`2029` PDFs aren't stored locally, and fix the `Scanned 0 lessons` vocab parity sub-call inside `audit_aqa_norman_england_gates.cjs`.
7. **[Post-Wk 3 Tooling Hygiene]** Extend `scripts/audit_kdp_commercial_rights.cjs --scan-all-kdp` (`L711`) to include `eee_student_textbook_80p` + both AQA 2027 site manifests; normalise the `2` `cme_new` rights strings (`cme_gcse_map_1978_operation_litani.svg`, `cme_arafat_strasbourg_1988.jpg`) and narrow the `3D_TRAP` regex so buildings/tanks (`norwich_guildhall`, `port_said_armour`) don't false-positive.
8. **[Fri 1 Jan 2027 Reminder]** On Public Domain Day 2027, verify `audit_kdp_commercial_rights.cjs` rolls cleanly to `UK <= 1956 / US <= 1931 / Crown < 1976`.
