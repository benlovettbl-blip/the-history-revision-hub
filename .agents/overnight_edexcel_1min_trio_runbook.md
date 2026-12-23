# Overnight All-In-One Edexcel 1-Min Revision Trio Runbook

> **Purpose:** Turnkey overnight rollout playbook for shipping the **11 remaining Pearson Edexcel GCSE (1HI0) 1-Min Revision Trios** (`170` base lessons + `3` dedicated Paper 1 Historic Environment Sources & Follow-Up cards = **`173` cards**) on the **Predator Helios 300** in a single safe, crash-proof run.
>
> **Single Source of Truth Rules:** Read `.agents/skills/rapid-revision-trio-engine/SKILL.md` and `.agents/classroom_freeze.json` before touching any file. All spoken, on-screen, Pack PDF, and A5 Card copy must be **100% board-neutral**, **British English**, **zero boilerplate**, and **100% school-anonymous** (`HistoryStep` / `"The History Department"` only).

---

## 1. Quick-Start Launch Commands (Predator Helios 300)

> **Before Bed:** Plug in the Predator Helios 300 and set Windows Power & Sleep to **Never Sleep when plugged in**.

### Default — All 11 Core Trios in One Night (`--skip-video`, ~2.5–3.5 hrs, ~£4 GCP Chirp 3 HD TTS)
```text
/goal Read "G:\My Drive\Antigravity Projects\Overnight_Edexcel_1Min_Trio_Runbook.md" and execute the full Edexcel 11-unit Core Trio overnight rollout.
```

### Optional Variants
* **Include local `1080×1920` YouTube Shorts (~5–7 hrs):**
  ```text
  /goal Read "G:\My Drive\Antigravity Projects\Overnight_Edexcel_1Min_Trio_Runbook.md" and execute the full Edexcel 11-unit overnight rollout WITH local vertical Shorts (omit --skip-video and archive finished MP4s to G:\My Drive\HistoryStep Exports\youtube\).
  ```
* **Partial Range (e.g. first 4 units only):**
  ```text
  /goal Read "G:\My Drive\Antigravity Projects\Overnight_Edexcel_1Min_Trio_Runbook.md" and execute units 1 to 4 only.
  ```

---

## 2. Step 0 — Mandatory 30-Second Predator Pre-Flight Gate

**STOP IMMEDIATELY (do NOT spend TTS credits or edit files) if ANY check below fails:**

1. **Sync repo:**
   ```powershell
   git pull origin main
   ```
2. **Verify local toolchain, auth & disk headroom (presence checks only — NEVER print secret values or tokens):**
   ```powershell
   Test-Path .\.venv\Scripts\python.exe
   Test-Path .\scripts\synth_align_chirp3.py
   .\.venv\Scripts\python.exe -c "import faster_whisper; print('faster_whisper OK')"
   Get-Command ffmpeg -ErrorAction Stop | Select-Object -ExpandProperty Source
   Test-Path "C:\Program Files\Google\Chrome\Application\chrome.exe"
   gcloud auth application-default print-access-token > $null 2>&1; if ($LASTEXITCODE -eq 0) { "GCP ADC OK" } else { "GCP ADC MISSING" }
   $envKeys = Get-Content .env -ErrorAction SilentlyContinue | Where-Object { $_ -match '^[A-Z0-9_]+=' } | ForEach-Object { ($_ -split '=')[0] }
   "R2 env keys present: $(($envKeys | Where-Object { $_ -match 'R2|CLOUDFLARE|S3_' }).Count)"
   Get-PSDrive C | Select-Object Name, @{N='FreeGB';E={[math]::Round($_.Free/1GB,1)}}
   ```
   - **Disk floor:** Require `>= 10 GB` free on `C:` for Core Trio (`--skip-video`), or `>= 25 GB` free if rendering local Shorts.
3. **Verify Classroom Freeze protection:**
   - Read `.agents/classroom_freeze.json`.
   - Strictly **zero edits** to frozen KS3 teaching units (`medieval_england`, `monarchy_religion_power`, `great_war_part2`) or any already-shipped Revision Trio unit (`weimar_nazi_germany`, `cme_new`, `edexcel_medicine`, `eee`).
4. **Confirm clean starting state for `git`:**
   - Check `git diff --cached --name-only` is empty before launching Unit 1.
   - Ignore unrelated pre-existing uncommitted local leftovers (`public/audio/rapid_recap/`, local CME HTML, research notes) — **always use `git commit --only`**.

---

## 3. Master 11-Unit Queue (Quickest → Longest)

Ordered from quickest (`12` lessons) to longest (`22+1` cards) so even an early stop locks in the maximum number of finished, committed units.

| # | Unit ID | Paper & Option | Cards | Exemplar & Lens Rules | Status | Commit |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `gcse_cold_war` | Paper 2 Period Study (`P4`) | 12 | Exemplar: `cme_new` · Lenses: `narrative`, `consequence`, `importance` | `[x] DONE` | `22039bd21` |
| 2 | `american_west` | Paper 2 Period Study (`P3`) | 12 | Exemplar: `cme_new` · Lenses: `narrative`, `consequence`, `importance` | `[x] DONE` | `a83409231` |
| 3 | `anglo_saxon_norman` | Paper 2 British Depth (`B1`) | 12 | Exemplar: `eee` · Default `causation`; `change_continuity` strictly where mocks/spec test extent of change | `[x] DONE` | `d7d685d14` |
| 4 | `richard_and_john` | Paper 2 British Depth (`B2`) | 12 | Exemplar: `eee` · Default `causation`; `change_continuity` strictly where mocks/spec test extent of change | `[x] DONE` | `dc20c3ef5` |
| 5 | `henry_viii_ministers` | Paper 2 British Depth (`B3`) | 12 | Exemplar: `eee` · Default `causation`; `change_continuity` strictly where mocks/spec test extent of change | `[x] DONE` | `9262c0cf6` |
| 6 | `usa` | Paper 3 Modern Depth (`33`) | 16 | Exemplar: `weimar_nazi_germany` · Lenses: `causation`, `change_continuity` | `[x] DONE` | `df5e6d2ec` |
| 7 | `russia_soviet_union` | Paper 3 Modern Depth (`30`) | 16 | Exemplar: `weimar_nazi_germany` · Lenses: `causation`, `change_continuity` | `[x] DONE` | `7c907bdcd` |
| 8 | `maos_china` | Paper 3 Modern Depth (`32`) | 16 | Exemplar: `weimar_nazi_germany` · Lenses: `causation`, `change_continuity` | `[x] DONE` | `6ffb6c639` |
| 9 | `crime_punishment` | Paper 1B + 1A Whitechapel (`10`) | 21 | Exemplar: `edexcel_medicine` · `change_continuity` (node-aware continuity labels), `causation`, `features` on KT5 + **1 dedicated Whitechapel Sources & Follow-Up card** | `[x] DONE` | `98f32d800` |
| 10 | `migrants_britain` | Paper 1B + 1A Notting Hill (`13`) | 21 | Exemplar: `edexcel_medicine` · Same Paper 1 rules + **1 dedicated Notting Hill Sources & Follow-Up card** | `[x] DONE` | `346111261` |
| 11 | `warfare_british_society` | Paper 1B + 1A London Blitz (`12`) | 23 | Exemplar: `edexcel_medicine` · Same Paper 1 rules + **1 dedicated London Blitz Sources & Follow-Up card** | `[x] DONE` | `993b327a7` |

> **Already Complete & Live (DO NOT Rebuild):** `weimar_nazi_germany` (23), `cme_new` (16), `edexcel_medicine` (27), `eee` (12).

---

## 4. Sequential Fresh-Subagent Dispatcher Rules

Why sequential fresh subagents? **Zero context fatigue at Unit #11** and **zero merge conflicts across the 7 shared wiring files**.

The Master Dispatcher loops through `[ ] PENDING` rows **strictly one unit at a time**, invoking **1 fresh `self` subagent per unit**. Each unit subagent MUST complete Steps A–D below before returning:

### A. Parallel KT Authoring (`4–6` Lessons per Batch)
1. Read `data/<unit>.json`, its verbatim spec JSON from `data/specifications/spec_unit_registry.json`, `.agents/skills/rapid-revision-trio-engine/SKILL.md`, and 1 exemplar lesson from the assigned exemplar unit (`data/rapid_recap/<exemplar>.json` + `data/rapid_recap/card_backs_<exemplar>.json`).
2. Fan out focused batches of `4–6` lessons per Key Topic (keeping `Going Deeper` plain-GCSE `<= 22` words/sentence, strictly 1-to-1 with `boost[k]`, and **Card Backs** strictly 1-to-1 verbatim `title === chips[k]`, `18–24` word `detail` with `1–2` balanced `**...**` bold anchor facts, `9–13` word `link`).
3. Merge cleanly into:
   - `data/rapid_recap/<unit>.json`
   - `data/rapid_recap/card_backs_<unit>.json`
4. Keep **all copy board-neutral** (zero `Edexcel`, `AQA`, `OCR`, `iGCSE`, `Paper 1/2/3`, mark tariffs, `"Pass 1/2"`, or `"Chip:"`), **British English**, zero boilerplate, and zero school names.
5. For Units 9–11 (Paper 1), include **1 dedicated Historic Environment Sources & Follow-Up Enquiries card** (`KT 5.7` equivalent) so Section A reaches 100% verbatim spec coverage cleanly.

### B. Mandatory Pre-TTS Automated Gates (`0` Errors, `0` Warnings)
Run **both** BEFORE spending a single penny on TTS:
```powershell
node scripts/audit_rapid_recap_quality.mjs --unit=<unit> --require-backs; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
node scripts/audit_gcse_spec_word_lock.cjs <unit> --strict --include-recaps; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
```
Fix any reported issue in JSON and re-run until both exit `0` with `0` errors and `0` warnings.

### C. Metadata, Chirp 3 Audio, PDFs & Morning Preview Pack
1. Add `UNIT_PACK_META` (`scripts/generate_rapid_revision_pack.mjs`) and `UNIT_CARD_META` (`scripts/generate_rapid_revision_cards.mjs`):
   - Use a commercial-cleared `coverImage` verified in `scripts/master_rights_database.json`.
   - Insert `\u2060` word joiner after en-dashes in 3-column `ktNames` (e.g. `1945–\u206091`) so 2-digit closing years never orphan onto a new line.
2. **Pilot Lesson 1 audio first (test natural British Chirp 3 before overriding!):**
   ```powershell
   node scripts/build_rapid_maps.mjs --unit=<unit> --lesson=<firstId> --tts=gcp_chirp3 --skip-video --skip-spec-gate
   ```
   - Listen to the generated MP3 via `read_file`. Add `applyTtsPronunciations()` overrides in `scripts/build_rapid_maps.mjs` **ONLY** for confirmed mispronunciations (never mutate display text, and never use 2-letter `Ee-`/`-ee`/`Ca-` splits).
3. **Compile full unit audio (Core Trio mode by default):**
   ```powershell
   node scripts/build_rapid_maps.mjs --unit=<unit> --all --tts=gcp_chirp3 --skip-video
   ```
   - *If the user explicitly requested Shorts:* omit `--skip-video`, and after compiling move generated `.mp4` files from `exports/youtube/<unit>/` to `G:\My Drive\HistoryStep Exports\youtube\<unit>\` so local SSD stays light.
   - Spot-check 2–3 finished MP3s via `read_file` for clean pacing and zero clipped syllables.
4. **Compile both PDFs + save preview PNGs for the morning 10-minute spot-check:**
   ```powershell
   node scripts/generate_rapid_revision_pack.mjs --unit=<unit> --preview=audits/overnight_trio_previews/<unit>/pack
   node scripts/generate_rapid_revision_cards.mjs --unit=<unit> --preview=audits/overnight_trio_previews/<unit>/cards
   ```
   - Confirm `pageOverflows: []`, `cardOverflows: []`, `bannedHits: []`, `strayAsteriskCount: 0`.
   - Inspect cover + first Front + first Back + densest Back PNGs via `read_file`.

### D. 7-File Wiring, Cloudflare R2 Sync & Scoped Local Commit
1. Register `<unit>` across all **7 wiring files**:
   1. `src/rapid_map_player.js` (`RAPID_MAP_UNITS`, `RAPID_MAP_COUNTS`, `RAPID_REVISION_PACK_PDFS`, `RAPID_REVISION_CARDS_PDFS`, plus `getLensFooterLabels` if needed)
   2. `src/data/unit_resources_catalog.js` (`rapidRevisionPack` + `rapidRevisionCards` using `PRINT_SPEC_A5_CARDS`)
   3. `src/engine/hero_launchpad.js` (verify dynamic lookup vs hardcoded list)
   4. `src/keyword_search.js` (verify catalog auto-indexing)
   5. `src/verified_pdf_manifest.js` (add both `/pdfs/<unit>_1min_revision_pack.pdf` and `_1min_revision_cards.pdf`)
   6. `scripts/generate_rapid_revision_pack.mjs` (`UNIT_PACK_META`)
   7. `scripts/generate_rapid_revision_cards.mjs` (`UNIT_CARD_META`)
2. **Sync audio & PDFs to Cloudflare R2:**
   ```powershell
   node scripts/sync_audio_to_r2.mjs --prefix=rapid_recap
   node scripts/sync_pdfs_to_r2.mjs
   ```
3. **Run unit verification gates:**
   ```powershell
   node scripts/audit_new_unit_completeness.cjs <unit>
   npm run audit:security
   node scripts/verify_sanitization.cjs
   ```
4. **Create ONE strictly scoped local commit for this unit (NEVER bare `git commit`, NEVER push inside the unit loop):**
   ```powershell
   git add -- data/rapid_recap/<unit>.json data/rapid_recap/card_backs_<unit>.json public/data/rapid_recap/<unit>.json src/rapid_map_player.js src/data/unit_resources_catalog.js src/verified_pdf_manifest.js scripts/build_rapid_maps.mjs scripts/generate_rapid_revision_pack.mjs scripts/generate_rapid_revision_cards.mjs data/r2_audio_sync_manifest.json data/r2_pdfs_sync_manifest.json
   git commit --only -m "feat(<unit>): ship complete <N>-card 1-Min Revision Trio" -- data/rapid_recap/<unit>.json data/rapid_recap/card_backs_<unit>.json public/data/rapid_recap/<unit>.json src/rapid_map_player.js src/data/unit_resources_catalog.js src/verified_pdf_manifest.js scripts/build_rapid_maps.mjs scripts/generate_rapid_revision_pack.mjs scripts/generate_rapid_revision_cards.mjs data/r2_audio_sync_manifest.json data/r2_pdfs_sync_manifest.json
   ```
   *(Include `src/engine/hero_launchpad.js` or `src/keyword_search.js` only if modified.)*
5. **Update Queue Status:** Mark the unit `[x] DONE (<short-hash>)` in **both** `.agents/overnight_edexcel_1min_trio_runbook.md` and `G:\My Drive\Antigravity Projects\Overnight_Edexcel_1Min_Trio_Runbook.md`.

### E. Failure Containment & Stop Rules
- **Single-unit failure:** If a unit fails any automated gate **twice** after repair, mark it `[!] BLOCKED (<short reason>)` in the queue table, restore only that unit's uncommitted files cleanly (`git checkout -- ...`), leave previously committed units intact, and **advance to the next unit**.
- **Global halt:** Stop the entire queue immediately **ONLY** on global GCP Chirp 3 billing/auth failure or Cloudflare R2 auth failure so no credits or work are wasted.

---

## 5. Dawn Finale — Single Build, Browser QA & Single Batched Push

After all queued units are `[x] DONE` or `[!] BLOCKED`:

1. **Clean production Vite build:**
   ```powershell
   Remove-Item -Recurse -Force dist -ErrorAction SilentlyContinue; npm run build
   ```
2. **Chromium QA (`C:\Program Files\Google\Chrome\Application\chrome.exe`):**
   - Spot-check 1 newly shipped unit (desktop `1280×800`, mobile `390×844`, `Hide & Blurt` `Cued` + `Full Blank` with `maxDelta=0px`, `?recap=<id>` deep-link) plus 1 neighbour surface (`ks2_ancient_egypt`).
3. **Final global verification gates:**
   ```powershell
   node scripts/audit_rapid_recap_quality.mjs --all --require-backs
   node scripts/audit_new_unit_completeness.cjs --all
   npm run audit:security
   node scripts/verify_sanitization.cjs
   ```
4. **Commit updated queue log locally & mirror to Google Drive:**
   ```powershell
   git add -- .agents/overnight_edexcel_1min_trio_runbook.md
   git commit --only -m "docs(agents): record overnight Edexcel 1-Min Trio rollout results" -- .agents/overnight_edexcel_1min_trio_runbook.md
   Copy-Item -Force .agents\overnight_edexcel_1min_trio_runbook.md "G:\My Drive\Antigravity Projects\Overnight_Edexcel_1Min_Trio_Runbook.md"
   ```
5. **ONE single batched push (`1` Cloudflare Workers Build for the whole night):**
   ```powershell
   git push origin main
   ```
6. **Morning Summary Report:** Reply concisely with:
   - Table of `[x] DONE` units (card counts + commit hashes) and any `[!] BLOCKED` unit(s) with exact reason.
   - Direct `file://` links to `audits/overnight_trio_previews/` for the user's 10-minute morning spot-check (cover wrap, sample Back card, and any unusual historical proper-noun MP3s).
