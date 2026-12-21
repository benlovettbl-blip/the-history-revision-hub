# Museum V2 Audio Close-Looks — 192 / 192 Automatic Relay Tracker

> **Goal:** Bring HistoryStep's Museum V2 from **`77 / 192`** to **`192 / 192` (`100%` of every exhibit across all `32 / 32` units)** using a 3-wave hands-free automatic relay (`Wave 1 → Wave 2 → Wave 3`).
> **Canonical Standard:** `audits/deep_research/deep_research_museum_audio_curator_pedagogy.md` + commit `7a074c461` (8-voice Curator Test standard, `loudnorm` levelling, `1.0s` glide / `0.75s` pauses, Eyes-First `read_file` inspection of EVERY object image before scripting, zero wall-label redundancy, strictly Gemini Studio Voices — zero Edge neural fallback).

---

## Progress Summary
- **Baseline (19 Dec 2026, `1e5a89b58`):** `77 / 192` exhibits (`9` full `6/6` wings + `23` `1/6` wings)
- **After Wave 1 (19 Dec 2026, `b7eb2ce23`):** `117 / 192` exhibits (`17` full `6/6` wings + `15` `1/6` wings; 100% Gemini Studio Voices, 0 Edge fallback, 121/121 R2 verified)
- **After Wave 2 (19 Dec 2026, `05ff41377`):** `157 / 192` exhibits (`25` full `6/6` wings + `7` `1/6` wings; 100% Gemini Studio Voices, 0 Edge fallback, 161/161 R2 verified)
- **After Wave 3 — FINAL COMPLETE (19 Dec 2026):** **`192 / 192` exhibits (`100%`, `32 / 32` full `6/6` wings; 100% Gemini Studio Voices, `0` Edge fallback, `192 / 192` exhibits + `196 / 196` `museum_tours` files R2 verified with `0` missing MP3s)**
- **Remaining:** **`0` exhibits — 3-wave relay 100% COMPLETE & CLOSED OUT**

| Wave | Status | Scope | Exhibits | Target Cumulative | Commit / Chat |
| :--- | :---: | :--- | :---: | :---: | :--- |
| **Relay Wave 1** | ✅ DONE | 8 KS3 Units (`medieval_england` → `age_of_revolutions`) | `40` | `117 / 192` | `b7eb2ce23` · 19 Dec 2026 · [Wave 1 Chat](conversation://6209d402-c4a4-4b33-aeff-a6f7efca5e9e) (`gemini-4-neon-xhigh`) |
| **Relay Wave 2** | ✅ DONE | 3 KS3 Units + `the_shoah` (Solemn) + 4 KS2 Units | `40` | `157 / 192` | `05ff41377` · 19 Dec 2026 · [Wave 2 Chat](conversation://8e41c91b-63b2-40ab-861d-4423c01841db) |
| **Relay Wave 3** | ✅ DONE | Final 7 KS2 Units (incl. solemn `ks2lhd_05`) | `35` | **`192 / 192 (100%)`** | 19 Dec 2026 · [Wave 3 Chat](conversation://0f96cbef-211b-4911-a58c-b132aae8f5d2) · **RELAY CLOSED OUT** |

---

## Exact Wave Manifests

### Relay Wave 1 — 8 KS3 Units (`40` exhibits → `117 / 192`)
*Age tier: KS3 (`45–65s`, `~90–130w`, 4 beats, rotating British voices — zero template sameness).*
- `medieval_england` (5): `med_eng_01`, `med_eng_03`, `med_eng_04`, `med_eng_05`, `med_eng_06`
- `medieval_world_connected` (5): `mwc_01`, `mwc_02`, `mwc_03`, `mwc_04`, `mwc_06`
- `monarchy_religion_power` (5): `mrp_01`, `mrp_02`, `mrp_03`, `mrp_04`, `mrp_06`
- `water_and_sanitation` (5): `was_01`, `was_02`, `was_03`, `was_04`, `was_05`
- `industrialisation_and_empire` (5): `ind_01`, `ind_02`, `ind_03`, `ind_05`, `ind_06`
- `second_british_empire` (5): `sbe_01`, `sbe_03`, `sbe_04`, `sbe_05`, `sbe_06`
- `australia` (5): `aus_01`, `aus_02`, `aus_03`, `aus_05`, `aus_06`
- `age_of_revolutions` (5): `aor_01`, `aor_02`, `aor_03`, `aor_04`, `aor_05`

### Relay Wave 2 — 3 KS3 + `the_shoah` (Solemn) + 4 KS2 Units (`40` exhibits → `157 / 192`)
*Age tiers: KS3 (`45–65s`), **Solemn `the_shoah` (`40–60s` with `2–3s` silent pauses, strict UCL/IHRA/Yad Vashem dignity — zero gamification/cliffhangers)**, Lower/Upper KS2 (`30–45s`, `~65–95w`, warm `ks2_storyteller_*`).*
- `great_war` (5): `gw1_01`, `gw1_02`, `gw1_03`, `gw1_04`, `gw1_06`
- `great_war_part2` (5): `gw2_01`, `gw2_03`, `gw2_04`, `gw2_05`, `gw2_06`
- `cold_war` (5): `cw_01`, `cw_02`, `cw_04`, `cw_05`, `cw_06`
- `the_shoah` (5, **`tone: 'solemn'`**): `shoah_01`, `shoah_02`, `shoah_03`, `shoah_04`, `shoah_05`
- `ks2_stone_to_iron_age` (5): `ks2_s2i_01`, `ks2_s2i_02`, `ks2_s2i_03`, `ks2_s2i_05`, `ks2_s2i_06`
- `ks2_ancient_egypt` (5): `ks2egypt_01`, `ks2egypt_02`, `ks2egypt_04`, `ks2egypt_05`, `ks2egypt_06`
- `ks2_ancient_greece` (5): `ks2ag_01`, `ks2ag_02`, `ks2ag_03`, `ks2ag_04`, `ks2ag_05`
- `ks2_romans` (5): `ks2rom_01`, `ks2rom_02`, `ks2rom_03`, `ks2rom_04`, `ks2rom_06`

### Relay Wave 3 — Final 7 KS2 Units (`35` exhibits → `192 / 192 = 100%`)
*Age tier: Upper KS2 (`30–45s`, `~65–95w`, warm `ks2_storyteller_female` / `ks2_storyteller_male`, concrete detective hooks, strict KS2 safeguarding).*
- `ks2_anglo_saxons_vikings` (5): `ks2asv_01`, `ks2asv_02`, `ks2asv_03`, `ks2asv_05`, `ks2asv_06`
- `ks2_early_islamic_baghdad` (5): `ks2baghdad_01`, `ks2baghdad_02`, `ks2baghdad_03`, `ks2baghdad_04`, `ks2baghdad_05`
- `ks2_maya_civilisation` (5): `ks2maya_01`, `ks2maya_02`, `ks2maya_03`, `ks2maya_04`, `ks2maya_06`
- `ks2_kingdom_of_benin` (5): `ks2benin_01`, `ks2benin_03`, `ks2benin_04`, `ks2benin_05`, `ks2benin_06`
- `ks2_crime_and_punishment` (5): `ks2cp_01`, `ks2cp_02`, `ks2cp_03`, `ks2cp_05`, `ks2cp_06`
- `ks2_victorian_britain` (5): `ks2vic_01`, `ks2vic_02`, `ks2vic_03`, `ks2vic_05`, `ks2vic_06`
- `ks2_local_history_detective` (5): `ks2lhd_01`, `ks2lhd_02`, `ks2lhd_04`, `ks2lhd_05`, `ks2lhd_06`

---

## Mandatory Per-Wave Execution & Automatic Baton-Pass Protocol

1. **Strict Write Lane (Zero Cross-Feature Interference):**
   - ONLY edit/write: `data/museum_v2_tours_specs.json`, `data/museum_v2_tour_hashes/*`, `public/audio/museum_tours/*`, `src/data/museum_v2/audio_close_looks.js`, `data/r2_audio_sync_manifest.json`, and `.agents/MUSEUM_V2_192_RELAY_TRACKER.md`.
   - NEVER touch `data/<unit>.json`, lessons, workbooks, textbooks, `Step Into`, or `scripts/master_rights_database.json`.
2. **Eyes-First + Batch Compile:**
   - Read each exhibit's curated metadata from `src/data/museum_v2/units/<unit>.js` / `pilot_curated.js` AND inspect EVERY exhibit's actual image file via `read_file` before writing its 4-beat Curator script.
   - Compile in small batches of `5–10` exhibits via `node scripts/compile_museum_v2_tours.mjs` (strictly Gemini Studio Voices — NEVER allow Edge neural fallback; stop & report if Gemini TTS quota truly hits HTTP 429).
3. **Gates, R2 Sync & Surgical Push:**
   - Run `npm run audit:museum-v2` (must exit `0`, 0 errors) and verify runtime count via `getMuseumV2Exhibits({ unitId: 'ALL' })`.
   - Upload delta MP3s to Cloudflare R2: `node scripts/sync_audio_to_r2.mjs --prefix=museum_tours` (`0` failed).
   - Run `npm run audit:security`, `npm run audit:privacy`, `node scripts/verify_sanitization.cjs`, and `npm run build`.
   - Check `git status --short`; stage **ONLY** the 5 Museum + tracker files (`data/museum_v2_tours_specs.json`, `data/museum_v2_tour_hashes/pilot_hashes.json`, `src/data/museum_v2/audio_close_looks.js`, `data/r2_audio_sync_manifest.json`, `.agents/MUSEUM_V2_192_RELAY_TRACKER.md`) — NEVER `git add -A` and NEVER stage unrelated files or `.mp3` binaries! Run `git pull --rebase origin main` if remote moved, commit cleanly, and `git push origin main`.
4. **Update This Tracker + Auto-Launch Next Relay Wave:**
   - Update the Progress Summary table above (`✅ DONE` + commit hash + date).
   - If another Wave remains (`Wave 1 → Wave 2`, `Wave 2 → Wave 3`), immediately call `ConversationService/CreateConversation` (see `C:\Users\fives\.gemini\antigravity\builtin\skills\conversations\SKILL.md`) with `projectId: $ANTIGRAVITY_PROJECT_ID`, tags `["museum-v2-192-relay"]`, trying model IDs in order `["gemini-4-neon-xhigh", "gemini-4-neon-high", "pro"]`, passing a complete self-contained baton prompt for the next Wave so the relay completes **100% hands-free to `192 / 192`**!
   - When **Wave 3** finishes **`192 / 192`**, verify `192 / 192` live runtime attachment and `0` missing MP3s in `data/r2_audio_sync_manifest.json`, mark `MUSEUM_V2_CURATION_TRACKER.md` updated if helpful, and stop with a celebratory plain-English completion summary!
