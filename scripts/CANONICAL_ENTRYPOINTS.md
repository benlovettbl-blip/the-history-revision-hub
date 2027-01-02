# HistoryStep — Canonical Script Entrypoints (2027)

> **Check here first before searching `scripts/`.** `scripts/` holds legacy/unit-specific compilers alongside the active v4/Gen-2 pipelines. Always prefer these canonical commands. Retired one-off scripts live in `scripts/archive/`.

---

## 1. Unit Sync, Database & Co-Adaptation
| Task | Canonical Command |
| :--- | :--- |
| Sync a unit (`data/<id>.json` → mirrors, DB, Stage answers) | `node scripts/sync_unit.cjs <unit_id>` *(add `--skip-pdfs` if PDFs unchanged)* |
| Rebuild compact master `database.json` | `node scripts/build_database.cjs` |
| Build per-unit runtime slices (`public/data/unit_runtime/`) | `node scripts/build_unit_runtime_slices.cjs` |
| Audit canonical `data/` ↔ `public/data/` sidecar parity | `npm run audit:sidecar-parity` (`scripts/audit_sidecar_parity.cjs`) |
| Sync Visual Story Sheets | `node scripts/sync_visual_story_sheets.cjs <unit_id>` |
| Sync / audit Classroom Spotlight answers | `node scripts/sync_spotlight_stage_answers.cjs <unit_id> --audit` |
| Sync Stage Questions | `node scripts/sync_stage_questions.cjs` |

## 2. Studio Audio & Cloudflare R2 Sync
| Task | Canonical Command |
| :--- | :--- |
| Delta Studio TTS (lessons / sources / prologues) | `node scripts/sync_unit_studio_media.mjs <unit_id>` *(pre-check with `--lessons-only --skip-tts`)* |
| Upload new/changed audio MP3s to R2 | `npm run sync:audio:r2` (`scripts/sync_audio_to_r2.mjs`) |
| Upload new/changed PDFs to R2 | `npm run sync:pdfs:r2` (`scripts/sync_pdfs_to_r2.mjs`) |
| Rebuild Master Rights Register PDF & JSON | `node scripts/generate_rights_register_pdf.cjs` |

## 3. Textbooks, Workbooks & Print Companions
| Task | Canonical Command |
| :--- | :--- |
| Core KS3 v2 Pupil Workbook (shared engine) | `scripts/components/render_core_ks3_workbook.cjs` *(called by unit `render_*_workbook.cjs`)* |
| KS1 Unit Suite (textbook/worksheets/PPTX) | `scripts/components/render_ks1_unit_suite.cjs` |
| KS2 16p Illustrated Textbook (`v4`) | `node scripts/render_ks2_illustrated_textbook.cjs <unit_id>` |
| GCSE Pure-Narrative Master Textbooks | `npm run build:textbook:gcse:all` / `scripts/compile_master_textbook.cjs` |
| Gen-2 Retrieval Companions ("Quiz Packs") | `node scripts/generate_retrieval_companion.cjs <unit_id>` *(or `--all`)* |
| AQA Rotating Historic Environment 8p Packs | `node scripts/render_aqa_historic_environment_pack.cjs` |
| Secondary Walk-In Teacher Guides | `node scripts/render_secondary_teacher_guides.cjs` |
| Print overflow & cover legibility gate | `node scripts/check_overflows.cjs <unit_id> --strict` |

## 4. 1-Min Revision Trios, Amazon KDP & YouTube
| Task | Canonical Command |
| :--- | :--- |
| Build 1-Min Rapid Recap audio + maps | `node scripts/build_rapid_maps.mjs --unit=<unit_id>` |
| Compile 1-Min Revision Pack PDF | `node scripts/generate_rapid_revision_pack.mjs --unit=<unit_id>` |
| Compile Duplex A5 Revision Cards PDF | `node scripts/generate_rapid_revision_cards.mjs --unit=<unit_id>` |
| Compile KDP A4 Paperback (GCSE 1-Min Book) | `node scripts/generate_kdp_rapid_revision_book.mjs` *(AQA site books: `generate_kdp_aqa_site_book.mjs`)* |
| Compile KDP 80p Full-Colour Visual Revision & Active Recall Book (v6 Locked Master) | `node scripts/generate_kdp_colour_revision_blurt_book.mjs --unit=<unit_id>` |
| Compile Wide Kindle EPUB3 & A+ Packs | `node scripts/generate_kdp_ebook.mjs` & `node scripts/generate_kdp_ebook_aplus_pack.mjs` |
| KDP Exam Authenticity & Commercial Rights Gates | `node scripts/audit_kdp_exam_authenticity.cjs --all` & `node scripts/audit_kdp_commercial_rights.cjs --scan-all-kdp` |
| KDP Vision PDF Proofreader (read-only pre-upload) | `node scripts/audit_kdp_book_vision.mjs --book=<cme|cold_war|medicine|all>` |
| School-Print PDF Vision Proofreader (read-only batch) | `node scripts/audit_school_pdfs_vision.mjs [--group=all|textbooks|workbooks|mocks]` |
| Semantic Concept Search Index (`£0.00` cached vectors) | `node scripts/build_semantic_search_concepts.mjs` |
| KS3 Double-Blind Model Standardisation | `node scripts/run_ks3_blind_standardisation.mjs` |
| YouTube Analytics & Scheduled Uploads | `node scripts/upload_youtube_api.mjs --analytics` *(always `--dry-run` before upload)* |

## 5. Quality, Pre-Commit, Release & Parallel Workflow
| Task | Canonical Command |
| :--- | :--- |
| Smart change-aware pre-commit (runs automatically) | `node scripts/run_smart_precommit.cjs` *(pass `--full` for all 13 gates)* |
| Full 15-gate pre-push release check + `build` + SEO | `npm run audit:pre-push` |
| Verify `scripts/` dependency reachability & zero broken root refs | `node scripts/audit_script_reachability.cjs --verify` |
| Post-deploy live site, R2, privacy & a11y check | `npm run audit:post-deploy` (`scripts/audit_live_and_a11y.mjs`) |
| Unit completeness scorecard (new/upgraded units) | `node scripts/audit_new_unit_completeness.cjs <unit_id> --diff-against=<sibling>` |
| Spec Word-Lock & Readability strict gates | `node scripts/audit_gcse_spec_word_lock.cjs <unit_id> --strict` & `node scripts/audit_readability.cjs <unit_id> --strict --language-strict` |
| Image integrity & 100% freshness check | `node scripts/verify_images.cjs --unit=<unit_id>` & `node scripts/verify_unit_freshness.cjs <unit_id>` |
| E2E Playwright smoke suite | `npm run test:e2e` (`scripts/e2e_smoke_test.mjs`) |
| Clean scratch/build caches (`dist/`, temp PNGs) | `npm run clean:cache` (`scripts/clean_cache.cjs --check` first) |
| Spin up isolated parallel-chat Git Worktree | `.\scripts\worktree_manager.ps1 -Create <name>` *(`-List` / `-Remove <name>`)* |
