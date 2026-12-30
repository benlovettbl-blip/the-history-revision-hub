# HistoryStep — Live Active Dashboard (`task.md`)

> **Keep this file `<= 5 KB` (active priorities & upcoming hard dates only).** Archive completed items older than 7 days to [`.agents/task_archive_2026.md`](file:///c:/Projects/historystep/.agents/task_archive_2026.md) (or `task_archive_2027.md`).

---

## 🎯 Active Priorities & Upcoming Hard Dates
| Target Date | Task | Status & Trigger |
| :--- | :--- | :--- |
| **Ready Now (KDP Support)** | **Link Wave 1 Paperback ↔ Kindle Formats (4 Pairs)** | Submit KDP Support request linking: `B0HXW6L6RT↔B0HXZ2N5M4` (Medicine), `B0HXXYDWBC↔B0HWMWDSLD` (EEE), `B0HXY136X7↔B0HTKDLM6W` (Cold War), `B0HXWMJVKF↔B0HXYLXQRS` (Weimar). |
| **Sun 3 Jan 2027** | **KDP Wave 2 Upload (`cme_new`, `crime_punishment`) + Wk 3 Step-0 Sign-Off** | Wave 2 paperbacks/eBooks/A+ packs pre-built on G: Drive (`G:\My Drive\HistoryStep Exports\kdp\`). Kick off Step-0 Sign-Off for **Wk 3: AQA 2027 Spanish Armada & Battle of Hastings** after Wed KDP Pre-Launch QA (`kdp-weekly-prelaunch-qa` sidecar). |
| **14–15 Jan 2027** | **YouTube Batch 3 (Cold War KT3 + Crime & Punishment + American West)** | Batches 1–2 (`10` flagship Crams + `6` Weimar Shorts + `18` Gallery stories) scheduled through `13 Jan` / `28 Feb 2027`. Check `exports/youtube/ROLLOUT_QUEUE.md` & `node scripts/upload_youtube_api.mjs --analytics`. |
| **Late Jan 2027** | **Close Temporary `ks2_ww2` Public PDF Allowlist** | Remove `'ks2_ww2'` from `PUBLIC_PDF_UNIT_ALLOWLIST` once the January KS2 teacher finishes (restoring 100% Staff Passkey lock on full books while keeping single-lesson worksheets free). |
| **Queued (On Request Only)** | **Optional Past-Paper Depth Audits (AQA / OCR / IGCSE / `spain_new_world`)** | Edexcel Paper 2 + Paper 1 & 3 depth patches are DONE. Keep completed units frozen unless a real teacher/buyer/exam-board issue or explicit request triggers a wave (`exam-specification-word-lock-engine/SKILL.md` Step 7). |

---

## 📊 Live Platform Snapshot (As of 30 Dec 2026)
- **Live Curriculum:** **`84` units** (`23/23` KS3, `12/12` KS2 prose-locked, `6/6` KS1, `17/17` Edexcel 1HI0, `11/11` AQA 8145, `4/4` OCR J198, `5/5` CIE 0470, `6/6` Edexcel 4HI1) · **`100%`** GCSE & iGCSE 1-Min Revision Trios · **`222`** pure-narrative textbooks · **`76/76`** Museum units (`318` Audio Close-Looks) · **`86`** Two-Voice Masterpiece Gallery stories (`66` units mapped, `18/30` postcard packs w/ bespoke QRs).
- **Amazon KDP:** **`8/8`** Wave 1 formats LIVE (`4` Paperbacks £7.99 + `4` Wide Kindles £3.99, `0` KDP Select) · **`8/8`** Approved UK A+ · Series `G9DGFBZD1ZJ` (`B0HXX81V6V`) P1→P2→P3 · **`8/8`** Author Central UK claimed.
- **Freezes & Audio:** **`0` active classroom freezes** ([`.agents/classroom_freeze.json`](file:///c:/Projects/historystep/.agents/classroom_freeze.json)) · **`0` pending TTS jobs** ([`.agents/tts_backlog.md`](file:///c:/Projects/historystep/.agents/tts_backlog.md)).
- **Parked (Do Not Touch Unless Requested):** Unexpected Museum print integration (`includeMuseumFieldFind = false` by default) & `20p` Compact Edition; `PLATFORM_UPGRADE_MASTER_CHECKLIST.md` `[5.2]` (`13/14` done).

---

## 🧭 Active Trackers & Key References
- **Canonical Scripts Cheat-Sheet:** [`scripts/CANONICAL_ENTRYPOINTS.md`](file:///c:/Projects/historystep/scripts/CANONICAL_ENTRYPOINTS.md) *(check here first before grepping `scripts/`)*
- **Parallel Chat Isolation:** `.\scripts\worktree_manager.ps1 -Create <name>` *(avoid running 2 editing chats in the same folder)*
- **Amazon KDP Master Plan & ROI:** [`.agents/AMAZON_PUBLISHING_MASTER_PLAN.md`](file:///c:/Projects/historystep/.agents/AMAZON_PUBLISHING_MASTER_PLAN.md) & [`audits/KDP_ROI_SCORECARD.md`](file:///c:/Projects/historystep/audits/KDP_ROI_SCORECARD.md)
- **Workbook Status:** [`WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md`](file:///c:/Projects/historystep/WORKBOOK_STATUS_AND_ROLLOUT_TRACKER.md) · **Platform Checklist:** [`PLATFORM_UPGRADE_MASTER_CHECKLIST.md`](file:///c:/Projects/historystep/PLATFORM_UPGRADE_MASTER_CHECKLIST.md) (`scripts/sync_upgrade_checklist_docx.cjs`)
- **Automated Sidecars (Fixed `30 Dec 2026`):** Monday 07:00 `weekly-historystep-health` & Wednesday 09:00 `kdp-weekly-prelaunch-qa` (both pointing at `c:\Projects\historystep`).

---

## ✅ Last 7 Days Shipped (24–30 Dec 2026)
- **`30 Dec` (AQA 8145 Option C Past-Paper Depth Closeout):** Re-audited all 11 AQA 8145 units (`0` RED) and executed Option C via isolated worktree — fixed 2 failing stem-lock items (`aqa_conflict_ww1 L2Q2`, `aqa_migration_empires L9Q1`), `aqa_elizabethan_england L13` prefix, `aqa_migration_empires L5 S1` `"bastions"`→`"walls"`, and `$0.00` `Kreisau Circle` / `Samuel Commission` / `habeas corpus` bridges; lifted **27 `<95w` AMBER blocks** across 5 units (`0` `<95w` w/ref across 11/11 units, `11/11` stem-lock & `11/11` FRESH, **27 delta Studio TTS clips**, `5` textbook suites + `3` workbooks/MS recompiled `0px` overflow, R2 synced `117` audio / `124` PDFs `0` failed).
- **`30 Dec` (Full-Site Audit & 6-Worker Parallel Remediation):** Rebalanced `148+` lessons (`0` `>= 3` stacks, `0` `<= 3`-block 5-source lessons across `84/84` units; added `audit:source-distribution` gate with chronology lock on `gcse_cold_war::lesson_1`); wired **`246` orphaned R2 audio pointers** (`cie_germany`, `cie_ww1`, `igcse_edexcel_usa`, `pre_1066_britain`) + synthesized **`51` Studio TTS clips** (`30` `medieval_lives_and_wars` prologues/sources + `8` GCSE + `13` KS1 delta clips, `62` uploaded to R2); unlocked **`+396` iGCSE `Spot-the-Cap` cards** (`36/36` across all `11` CIE `0470` & Edexcel `4HI1` courses); generalized `exam_trend_matrix.js`, `exam_practice_adapter.js`, `quiz_zone.js`, `views.js`, `marking_bank.js` & `lesson_renderer.js`; cleared `maos_china` (`237→0`), `russia_soviet_union` (`207→0`), `aqa_migration_empires` (`119→0`), `aqa_conflict_asia` (`32→0`), `post_war_britain` (`20→0`), `british_america` (`8→0`), `weimar_nazi_germany` (`1→0`), `warfare_british_society` (`2→0` + L17/L19–22 `2(b)` follow-up mismatch), `cie_usa`/`igcse_edexcel_usa` (`11→0` Do Now grounding), `spain_new_world` (`3→0` dupes), `crime_punishment` spec-lock, `cme_new` jargon, `migrants_britain` (`7→0` enquiries), KS1 craft (`14→0`), KS2/KS3 `"GCSE"` leaks (`0/84`), `19` pre-Wave-4 map SVGs (`0` advisories); repaired `audit_curricular_pillars.cjs`, `verify_source_act_alignment.cjs` & expanded 6 legacy audit scripts to all `84` units.
- **`30 Dec`:** **Masterpiece Gallery Wave 4 (`PRE-JAN1-W8`)** shipped via isolated worktree — **`74 → 86`** strict PD/CC0/Crown Two-Voice stories (`72` beats, `36M/36F`, `17.2 min`, `0` Edge fallbacks, Ears-First checked), mapped units **`44 → 66`** (filling OCR J198, KS2/KS1, Stuarts, Early Modern Empires, Australia, American West, USA, Russia), `9` exact-match postcard QRs added (`18/30` unit packs, `8` PDFs rebuilt), R2-synced (`0` failed); KS2 Spotlight safeguarding tightened.
- **`30 Dec`:** Double-blind standardisation completed across **all 3 non-Edexcel boards** (**`81` shuffled scripts**, `33/33` disguised HistoryStep models top-band: CIE `0470` `22/32 = 68.8%` exact / `100% ±1L`, Edexcel `4HI1` `8/11 = 72.7%` / `100% ±1L`, OCR `J198` `1/5` / `-1.40L` bias) — locked 14 boundary rules into `examiner_memory_bank.json`, mirrored all 3 reports to Drive, fixed `cie_russia_l1_q3` + `igcse_edexcel_germany` L1 polish (`$0.00` TTS), `155/155` mocks `0` issues; 18-unit Narrative Craft Relay (`28` blocks, `18/18` fresh + R2 synced); AQA 8145 40-script audit (`17eb73ea6`) + 227-model L4 upgrade (`d5296c098`); workflow overhaul (`2c515bbe2`, `dfcaccba5`); Edexcel/iGCSE stage/spec-lock polish (`33c0ced4d`, `1495bb236`, `fa7883e6a`, `bef0ab7fd`).
- **`29–30 Dec`:** Pre-1-Jan-2027 Studio Audio Blitz Waves 1–7 complete — `100%` of Edexcel 1HI0, AQA 8145, OCR J198, CIE 0470, and Edexcel 4HI1 Book-First v2 1-Min Revision Trios, KS3 Word Whispers (`838/838`), Masterpiece Gallery Wave 3 (`74`), AQA 2027 Cohort Lock & Armada/Hastings Blurt audio, and Paper 1 & 3 past-paper depth patches.
- **`26–28 Dec`:** KS3 Master Roadmap `23/23` (`100%`) complete (`russia_china_revolutions`, `early_modern_empires`, `medieval_lives_and_wars`, `pre_1066_britain`), Staff Passkey full-PDF firewall, universal pure-narrative textbook headers/footers (`audit:textbook-pure`), and Projector `Open Textbook` overlay.
- **`25–27 Dec`:** Amazon KDP Wave 1 (`8/8` formats + `8/8` UK A+) live & Series polished; ROI scorecard locked.
- **`24 Dec`:** `british_america` (`17/17` Edexcel 1HI0 complete) + `spain_new_world` parity + Museum Standardisation Phases 1–4 (`76/76`).
