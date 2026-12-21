# Visual Upgrades (`plate_tabs` + Map-to-Photo) — 8-Wave Hands-Free Automatic Relay Tracker

> **Goal:** Complete zero-bloat visual evidence upgrades (**three-tab `plate_tabs` boxes** + **100% of remaining untapped `Interactive map | Archival photo` toggles**) across **`36 / 36` core units** (`7` baseline complete + `29` relay units across **8 hands-free waves**), bringing HistoryStep's remaining untapped hook maps from **`42`** down to **`0`**.
> **Architecture:** Mirrors `.agents/MUSEUM_V2_192_RELAY_TRACKER.md` — each wave runs autonomously in a fresh conversation, passes every visual/provenance/security/Chromium gate, commits ONLY its pure unit data files + this tracker via `git commit --only`, pushes to `origin main`, and automatically starts Wave `N + 1` via `ConversationService/CreateConversation`.

---

## Progress Summary

- **Baseline (Waves 0–6, pushed to `origin main`):** **`7 / 36` units complete**
  - `edexcel_medicine` (`2f9b9c7aa`, `a3dd8e297` + baseline map finish) — DNA + Surgery + Penicillin + Gas Protection `plate_tabs` + `7/7` Map-to-Photo toggles
  - `gcse_cold_war` (`4d1e2239f` + baseline map finish) — 4 `plate_tabs` + `9/9` Map-to-Photo toggles (`100%`)
  - `weimar_nazi_germany` (`938468ea3`) — 5 `plate_tabs` + 6 Map-to-Photo toggles
  - `eee` (`05ff41377`) — 5 `plate_tabs` + 6 Map-to-Photo toggles
  - `crime_punishment` (`31ac6c739`) — 9 `plate_tabs` (incl. Whitechapel Atlas → Leman St HQ / Bull's-Eye Beat)
  - `usa` (`c05872209`) — 6 `plate_tabs` + 5 Map-to-Photo toggles (`6/6 = 100%`)
  - `age_of_revolutions` (`b24591193`) — 4 museum `plate_tabs` + final Map-to-Photo toggle (`7/7 = 100%`)
  - *Also fixed platform-wide:* False single-word dossier pills (`Scotland`, `Poor`, etc.) in `src/engine/narrative_annotator.js` (`993421632`).
- **Relay Status:** 🎉 **100% COMPLETE PLATFORM-WIDE — `36 / 36 (100%)` core units upgraded · `156` multi-tab `plate_tabs` boxes (`467` tabs) · `102 / 102 (100%)` Map-to-Photo toggles active (`0` untapped maps left anywhere across all 36 units!)**

| Wave | Status | Scope | Units | Untapped Maps | Target Cumulative | Commit / Chat |
| :--- | :---: | :--- | :---: | :---: | :---: | :--- |
| **Relay Wave 1** | ✅ DONE | Core GCSE Completion (`cme_new`: 4/4 maps + 6 `plate_tabs`; `american_west`: 4/4 maps + 5 `plate_tabs`) | `2` | `8 → 0` | **`9 / 36`** (`34` maps left) | `6d026505d` · [Wave 1](conversation://01d4af9c-8593-47e1-b828-9b2f6a349738) |
| **Relay Wave 2** | ✅ DONE | KS3 Medieval–First Empire (`medieval_england`: 3/3 maps + 4 `plate_tabs`; `medieval_world_connected`: 2/2 maps + 4 `plate_tabs`; `monarchy_religion_power`: 1/1 map + 4 `plate_tabs`; `first_british_empire`: 3/3 maps + 4 `plate_tabs`) | `4` | `9 → 0` | **`13 / 36`** (`25` maps left) | `7e511bd27` · [Wave 2](conversation://5f54ccd7-3cc4-4205-8b08-5d27ddc4ae89) |
| **Relay Wave 3** | ✅ DONE | KS3 Industrial, Empire & Australia (`water_and_sanitation`: 2/2 maps + 4 `plate_tabs`; `industrialisation_and_empire`: 2/2 maps + 4 `plate_tabs`; `second_british_empire`: 2/2 maps + 4 `plate_tabs`; `australia`: 2/2 maps + 4 `plate_tabs`) | `4` | `8 → 0` | **`17 / 36`** (`17` maps left) | `d96359aa1` · [Wave 3](conversation://d0fcddf8-ce04-4e04-9b94-b62b8f82ea35) |
| **Relay Wave 4** | ✅ DONE | KS3 Modern Conflict & Shoah (`great_war`: 3/3 maps + 4 `plate_tabs`; `great_war_part2`: 2/2 maps + 4 `plate_tabs`; `interwar_ww2`: 4/4 maps + 4 `plate_tabs`; `the_shoah`: 3/3 maps + 4 `plate_tabs` — **SOLEMN**) | `4` | `12 → 0` | **`21 / 36`** (`5` maps left) | `2751e297a` · [Wave 4](conversation://c70a00bc-8ca5-4b07-bb27-0ed5a97f4710) |
| **Relay Wave 5** | ✅ DONE | KS3 Post-War + KS2 Flagship (`cold_war`: 2/2 maps + 4 `plate_tabs`; `post_war_britain`: 2/2 maps + 4 `plate_tabs`; `us_civil_rights`: 1/1 map + 4 `plate_tabs`; `ks2_ww2`: 5 U-rated `plate_tabs`) | `4` | `5 → 0` | **`25 / 36`** (**`0` maps left!**) | `9b74c5301` · [Wave 5](conversation://e73e9ceb-069c-4c68-9bf8-4a8b88bcf1c0) |
| **Relay Wave 6** | ✅ DONE | KS2 Ancient & Early Britain (`ks2_stone_to_iron_age`: 4 U-rated `plate_tabs`; `ks2_ancient_egypt`: 4 U-rated `plate_tabs`; `ks2_ancient_greece`: 4 U-rated `plate_tabs`; `ks2_romans`: 4 U-rated `plate_tabs`) | `4` | `0` | **`29 / 36`** (**`0` maps left!**) | `710e948b1` · [Wave 6](conversation://d64a9662-e9f8-4065-8b3a-23afc53188ed) |
| **Relay Wave 7** | ✅ DONE | KS2 World & Medieval (`ks2_anglo_saxons_vikings`: 4 U-rated `plate_tabs`; `ks2_early_islamic_baghdad`: 4 U-rated `plate_tabs`; `ks2_maya_civilisation`: 4 U-rated `plate_tabs`; `ks2_kingdom_of_benin`: 3 U-rated `plate_tabs`) | `4` | `0` | **`33 / 36`** (**`0` maps left!**) | `f4d2d0ab0` · [Wave 7](conversation://93c57b97-6297-4d01-88a0-a8384dd0b79f) |
| **Relay Wave 8** | ✅ DONE | KS2 Modern & Local — **FINAL** (`ks2_crime_and_punishment`: 4 U-rated `plate_tabs`; `ks2_victorian_britain`: 4 U-rated `plate_tabs`; `ks2_local_history_detective`: 4 U-rated `plate_tabs`) + Baseline Map Finish (`edexcel_medicine`: 7/7 maps; `gcse_cold_war`: 9/9 maps → `102/102` active!) | `3` | `10 → 0` | **`36 / 36 (100%)`** 🎉 | `73624a3f9` · [Wave 8 (FINAL)](conversation://b6406c98-ab66-4c41-a45e-3cbdd0bd20a5) |

---

## Exact Wave Manifests

- **Relay Wave 1 (Core GCSE, `2` units, `8` untapped maps):**
  - `cme_new` (GCSE, 13 lessons, **4** untapped maps, ~118 free registered assets) — target: 4/4 maps + 5–6 `plate_tabs`
  - `american_west` (GCSE, 12 lessons, **4** untapped maps, ~33 free registered assets) — target: 4/4 maps + 4–5 `plate_tabs`
- **Relay Wave 2 (KS3, `4` units, `9` untapped maps):**
  - `medieval_england` (**3** maps) · `medieval_world_connected` (**2** maps) · `monarchy_religion_power` (**1** map) · `first_british_empire` (**3** maps) — target: all 9 maps + 3–4 `plate_tabs` per unit
- **Relay Wave 3 (KS3, `4` units, `8` untapped maps):**
  - `water_and_sanitation` (**2** maps) · `industrialisation_and_empire` (**2** maps) · `second_british_empire` (**2** maps) · `australia` (**2** maps) — target: all 8 maps + 3–4 `plate_tabs` per unit
- **Relay Wave 4 (KS3, `4` units, `12` untapped maps):**
  - `great_war` (**3** maps) · `great_war_part2` (**2** maps) · `interwar_ww2` (**4** maps) · `the_shoah` (**3** maps — **STRICT SOLEMN UCL/IHRA/Yad Vashem tone!**) — target: all 12 maps + 3–4 `plate_tabs` per unit
- **Relay Wave 5 (KS3 + KS2 Flagship, `4` units, `5` untapped maps → `0` remaining):**
  - `cold_war` (**2** maps) · `post_war_britain` (**2** maps) · `us_civil_rights` (**1** map) · `ks2_ww2` (**0** maps, ~35 free registered museum artefacts — **STRICT KS2 U-rated safeguarding!**) — target: all 5 maps + 3–5 `plate_tabs` per unit
- **Relay Wave 6 (KS2 Ancient & Early Britain, `4` units — STRICT KS2 U-rated safeguarding):**
  - `ks2_stone_to_iron_age` · `ks2_ancient_egypt` · `ks2_ancient_greece` · `ks2_romans` — target: 3–4 `plate_tabs` per unit
- **Relay Wave 7 (KS2 World & Medieval, `4` units — STRICT KS2 U-rated safeguarding):**
  - `ks2_anglo_saxons_vikings` · `ks2_early_islamic_baghdad` · `ks2_maya_civilisation` · `ks2_kingdom_of_benin` — target: 3–4 `plate_tabs` per unit
- **Relay Wave 8 (KS2 Modern & Local — FINAL, `3` units — STRICT KS2 U-rated safeguarding):**
  - `ks2_crime_and_punishment` · `ks2_victorian_britain` · `ks2_local_history_detective` — target: 3–4 `plate_tabs` per unit

---

## Mandatory Per-Wave Execution Standard (Zero Bloat, Zero Breakage)

1. **Strict Write Lane:**
   - ONLY modify `data/<unit>.json` (strictly visual fields: `plate_tabs`, plus `image`/`image_alt`/`caption` on untapped `stage_hook_map` blocks) and `.agents/VISUAL_UPGRADES_RELAY_TRACKER.md` (plus the unit outputs written by `sync_unit.cjs <unit>`).
   - NEVER edit `narrative_blocks` prose (`text`/`content`/`paragraphs`/`title`), `stage_hook_map`, `scripts/master_rights_database.json`, `database.json` manually, or any unrelated concurrent-chat files (`cie_*`, `step_into`, `museum_v2`, `public/audio/`).
2. **`$0.00` TTS Prose Lock:**
   - Back up every `data/<unit>.json` to `temp_backups/<unit>_before_relay.json` BEFORE editing.
   - Compute SHA-256 of all `narrative_blocks` prose (`title`, `text`, `content`, `paragraphs`) before & after editing and **assert byte-identical**.
3. **100% Unit-Registered Commercial-Cleared Reuse + Mandatory Eyes-First Inspection:**
   - ONLY pick images already on disk AND registered with `commercial_use_permitted === true` **under that EXACT `unitId`** inside `scripts/master_rights_database.json` (`0` downloads, `0` Rights-DB edits, `0` `UNTRACKED PROVENANCE` errors).
   - Visually inspect **EVERY** candidate image via `read_file` BEFORE assigning/captioning. Reject any watermarked, touristy, blurry, anachronistic, or mismatched image, and reject any duplicate already used in that lesson's `banner_image`, `cameo`, other blocks, `plate_tabs`, `stage_hook_map`, or `sources`.
   - Use **PowerShell single-quoted here-strings** (`@' ... '@ | node`) for inline Node scripts on Windows PowerShell 5.1.
4. **Target Density & Pill Rules:**
   - Activate **100%** of untapped `stage_hook_map` toggles in each unit (`block.image` distinct from `stage_hook_map.image`; **NEVER** put `plate_tabs` on a `stage_hook_map` block).
   - Add **3–5 flagship three-tab `plate_tabs` boxes** per unit (4–6 for 12+ lesson GCSE units; 3–4 for 5–7 lesson KS3/KS2 units).
   - Keep pill labels concise (**`<= 15` chars**; **`<= 14` chars** on KS2) so all 3 fit on **ONE horizontal line** at `1280px` desktop (`uniqueRows === 1`).
   - Preserve each block's existing `image`, `image_alt`, and `caption` as **Tab 1** (and keep top-level `image`/`image_alt`/`caption` matching Tab 1 for print/PDF fallback).
5. **Safeguarding & Tone Locks:**
   - **`the_shoah` (Wave 4):** Strictly solemn UCL / IHRA / Yad Vashem dignity — archival documents, maps, objects, and pre-war community life ONLY; zero graphic atrocity photographs, zero sensationalised labels.
   - **All `ks2_*` units (Waves 5–8):** Strictly child-friendly U-rated museum artefacts, everyday life scenes, and accessible warm labels (`<= 14` chars).
   - **School Anonymity:** Never mention the user's school name anywhere; use **"HistoryStep"**.
6. **Mandatory Verification Gates:**
   - Per unit: `node scripts/verify_images.cjs --unit=<unit>` (`0` errors / duplicates) and `node scripts/sync_unit.cjs <unit>` (`100%` success).
   - Per wave (once all wave units are synced):
     1. `npm run audit:provenance` (`0` violations)
     2. `npm run audit:security` (includes `audit:privacy`, `100% PASS`)
     3. `node scripts/verify_sanitization.cjs` (`0` issues)
     4. `npm run sync:pdfs:r2` (`0` failed)
     5. `npm run build` (exit `0`)
     6. **Live Chromium Verification:** Serve `dist/` read-only on spare port `4199` (cleanly closed in `finally`), launch `puppeteer` with `executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'`. Use a tall no-scroll viewport (`1280×6500`) to capture 2–4 clean proof screenshots (no scroll/clip race), then check `1280×800` and `390×844` overflow. Assert across EVERY upgraded lesson: `0px` desktop/mobile overflow, `uniqueRows === 1` on every `.hh-plate-tabs-bar`, `100%` of tab images load (`complete && naturalWidth > 0`), `100%` of Map-to-Photo toggles switch cleanly, `0` broken images, `0` console/page errors. Visually inspect every captured proof screenshot via `read_file`.
7. **Safe Isolated Git Commit & Push (Zero Index Collision!):**
   - Update this tracker's Progress Summary table (`✅ DONE`, commit SHA, exact counts, chat link).
   - **NEVER** run `git add -A` or pre-stage files in the shared index (another chat may be committing in the same repo).
   - Collect ONLY tracked files via `git ls-files` for this wave's units (`data/<u >.json`, `public/data/<u>.json`, `units/<u>/data.js`, `public/units/<u>/data.js`, `public/units/<u>/data.json`) plus `.agents/VISUAL_UPGRADES_RELAY_TRACKER.md`.
   - Commit directly with: `git commit --only -m "feat(visual-relay): Wave <N> — <short summary>" -- <tracked files>`
   - Verify `git show --stat HEAD` lists ONLY those files.
   - Run `git push origin main` (if rejected as non-fast-forward, run `git pull --rebase --autostash origin main`, re-verify `git show --stat HEAD`, then `git push origin main`).
8. **Automatic Baton-Pass Protocol (Waves 1 → 8):**
   - Immediately after pushing Wave `N` (for `N = 1..7`), run the snippet below via Node.js (`@' ... '@ | node`) to launch Wave `N + 1` automatically in a fresh conversation:
     ```js
     const http = require('http');
     const addr = process.env.ANTIGRAVITY_LS_ADDRESS;
     const csrf = process.env.ANTIGRAVITY_CSRF_TOKEN;
     const projectId = process.env.ANTIGRAVITY_PROJECT_ID;
     const [host, port] = addr.split(':');

     function tryCreate(modelList, idx = 0) {
       if (idx >= modelList.length) {
         console.error('All model IDs failed!');
         process.exit(1);
       }
       const body = JSON.stringify({
         projectId,
         title: NEXT_TITLE,
         tags: ['visual-upgrades-relay'],
         model: modelList[idx],
         prompt: [{ text: NEXT_PROMPT }],
       });
       const req = http.request({
         hostname: host,
         port: Number(port),
         path: '/product.v1.ConversationService/CreateConversation',
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
           'Connect-Protocol-Version': '1',
           'x-antigravity-csrf-token': csrf,
           'Content-Length': Buffer.byteLength(body),
         },
       }, (res) => {
         let data = '';
         res.on('data', (c) => (data += c));
         res.on('end', () => {
           if (res.statusCode >= 200 && res.statusCode < 300) {
             const parsed = JSON.parse(data);
             console.log('LAUNCHED:', parsed.conversation?.id, 'model:', modelList[idx]);
           } else {
             console.warn(`Model ${modelList[idx]} failed (${res.statusCode}):`, data.slice(0, 200));
             tryCreate(modelList, idx + 1);
           }
         });
       });
       req.on('error', (e) => {
         console.error(e.message);
         process.exit(1);
       });
       req.write(body);
       req.end();
     }
     tryCreate(['gemini-4-neon-high', 'pro', 'flash']);
     ```
   - Stop cleanly ONLY after **Relay Wave 8** completes **`36 / 36 (100%)`**, with a concise celebratory summary and **zero** further spawns!
