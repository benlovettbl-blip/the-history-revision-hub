# Museum V2 — 156-Exhibit Eyes-First Visual & Map-Route Audit Report

**Platform:** HistoryStep — The History Revision Hub  
**Scope:** All **27 relay-curated unit sidecars (`156` exhibits)** from Waves 3–17 (paired with the 30 Wave 0–2 pilot exhibits and 6 curated exhibits in `the_shoah` for **192 total active exhibits across 32 units**).  
**Method:** Autonomous unit-by-unit inspection where every exhibit image file was directly opened via `read_file` and checked against its prose, `alt`, `scale`, `lightBackdrop`, `isDocumentaryPhoto`, `tone`, and `journey.mainWaypoints` ocean/land geometry, followed by automated `audit_museum_v2.cjs` validation after every leg.

---

## Executive Summary

- **Units audited:** `27` relay-curated units across **5 legs**
- **Exhibits visually inspected:** `156` (`58` confirmed fix records applied; all remaining exhibits verified clean)
- **Key error classes caught & fixed:**
  1. **Maritime Map-Route Land Clipping (`journey.mainWaypoints`):** Caught sea legs clipping across continental Europe (`iww2_01`), Socotra Island (`iww2_05`), Kent / Isle of Wight / Long Island / Nantucket (`mrp_02`, `mrp_04`, `mrp_06`, `ind_05`, `sbe_06`, `cw_04`, `eee_01`, `eee_02`, `eee_05`, `ks2benin_02`), Orkney & Outer Hebrides (`mrp_03`), South Africa / Madagascar / Sri Lanka (`sbe_02`), and Sicily / East Kent (`ks2ag_05`).
  2. **Literal Visual Mismatches (`alt`, `hook`, `wallLabel`, `hideLabelPrompt`):** Caught object count errors (`sbe_01` 6 wooden components vs 5; `ks2asv_06` 5 Bayeux onlookers vs 4), anatomical/physical geometry errors (`iww2_04`, `aor_05`, `med_eng_02`, `gw1_01`, `gw1_02`, `edmed_05`, `eee_04`, `ks2_s2i_03`, `ks2_s2i_05`, `ks2ag_01`, `ks2ag_03`, `ks2baghdad_01`, `ks2baghdad_02`, `ks2baghdad_06`, `ks2maya_02`, `ks2maya_04`, `ks2benin_01`, `ks2benin_02`, `ks2benin_06`, `ks2cp_01`), and literal text/ink/transcription corrections (`iww2_03`, `iww2_05`, `aor_04`, `sbe_04`, `sbe_05`, `pwb_04`, `wng_05`, `wng_06`, `ks2cp_02`).
  3. **Scale & Backdrop Calibration (`scale`, `lightBackdrop`, `isDocumentaryPhoto`):** Fixed coin comparisons (`ind_01`, `gw2_03`), corrected neutral-grey vs bright-white `lightBackdrop` flags (`ind_05`, `aus_04`, `aus_06`, `gw2_04`, `eee_04`, `ks2rom_02`, `ks2asv_06`, `ks2cp_06`), and cleared inaccurate `isDocumentaryPhoto: true` on non-scene objects (`ks2lhd_02`, `ks2lhd_05`).
  4. **Solemn Witness Safeguarding (`tone: 'solemn'`):** Promoted the 1916 Durham Light Infantry battlefield cross memorial (`ks2lhd_05`) to `tone: 'solemn'` with `hideLabelPrompt: ''` and `connected: []`, and removed the cross-link to it from `ks2lhd_06`.

---

## Per-Unit Audit Register (27 Units / 156 Exhibits)

### Leg 1 — KS3 Waves 3–4 (20 Exhibits)
- **`interwar_ww2` (`iww2_01, iww2_03, iww2_04, iww2_05`) — 4 fix records:**
  - `iww2_01`: Added Baltic–Øresund–Kattegat–Skagerrak–North Sea–Thames `mainWaypoints` + `mainCallout` (eliminating 38/41-point European overland clip).
  - `iww2_03`: Corrected `hideLabelPrompt` (`inked underneath`, not pencilled).
  - `iww2_04`: Corrected `alt`, `hideLabelPrompt`, and `wallLabel` to match the flat lower steel spring blade, round embossed snap-dimple, and elongated oval top thumb groove.
  - `iww2_05`: Aligned date/address attribution to Edith Wilson's handwriting vs Perth `NOV 43` postmark, and moved Arabian Sea waypoints north (`[62.0, 10.5] -> [54.2, 13.7] -> [48.5, 12.8]`) to clear Socotra Island.
- **`age_of_revolutions` (`aor_01..aor_05`) — 2 fix records (`aor_01, aor_02, aor_03` clean):**
  - `aor_04`: Replaced unpictured Parliament reference in `alt` with `10 Downing Street` (`HOME OFFICE` / `Nº 10 TRADESMANS ENTRANCE`) and removed verbatim quotes around `Holloway Prison Wall` (`wallLabel`).
  - `aor_05`: Changed `hangs from fine chains` to `flanked by fine chains` (`wallLabel`).
- **`medieval_england` (`med_eng_02..med_eng_06`) — 1 fix record (`med_eng_03..06` clean):**
  - `med_eng_02`: Clarified two split wooden halves laid head-to-tail, each pierced by one square peg-hole at its wide butt end.
- **`monarchy_religion_power` (All 6 exhibits) — 4 fix records (`mrp_01, mrp_05` clean):**
  - `mrp_02`: Routed departure down Thames Estuary and New York arrival south of Long Island.
  - `mrp_03`: Routed North Atlantic Armada retreat around Orkney/Shetland, west of the Outer Hebrides, and round Malin Head.
  - `mrp_04`: Fixed `alt` (`hinged cheekpiece`) and Thames/Long Island `mainWaypoints`.
  - `mrp_06`: Added Hook of Holland exit waypoint and routed NY Harbor arrival south of Long Island.

### Leg 2 — KS3 Waves 5–7 (36 Exhibits)
- **`industrialisation_and_empire` (All 6 exhibits) — 3 fix records (`ind_02, ind_03, ind_04, ind_06` clean):**
  - `ind_01`: Corrected `scale` (29 mm token is slightly larger than a 28.4 mm £2 coin).
  - `ind_05`: Set `lightBackdrop: false`, corrected `cast` -> `struck` for Benjamin Wyon's die-struck medal, and routed Channel departure via Thames Estuary and Dover Strait.
- **`second_british_empire` (All 6 exhibits) — 5 fix records (`sbe_03` clean):**
  - `sbe_01`: Corrected `hook` (`Six wooden pieces`) and `alt` (`one tall square-cut elm block... two rounded shells... three dark lignum-vitae sheaves`).
  - `sbe_02`: Routed Cape-to-Madras waypoints cleanly round Cape Agulhas, east of Madagascar, and round southeastern Sri Lanka.
  - `sbe_04`: Matched handwritten ink lines to `OF`, `Prepared by`, `HOWARDS & SONS,`, and `Stratford`, changing `Overprinted` -> `Marked`.
  - `sbe_05`: Updated `hideLabelPrompt` (`between pairs of prize medals... small printed reassurance "IS NOT POISONOUS"`).
  - `sbe_06`: Added south-of-Cape-Cod / Long Island ocean approach waypoints before New York.
- **`australia` (All 6 exhibits) — 3 fix records (`aus_01, aus_03, aus_05` clean):**
  - `aus_02`: Fixed `hideLabelPrompt` & `chapters[1]` from worn/faded bottom line to unfinished stipple-punched `"from the"`.
  - `aus_04`: Set `lightBackdrop: false` on sepia cabinet-card portrait.
  - `aus_06`: Set `lightBackdrop: false` on full-page aged newsprint scan.
- **`post_war_britain` (All 6 exhibits) — 1 fix record (`pwb_01..03, pwb_05..06` clean):**
  - `pwb_04`: Distinguished black pre-printed company header from purple ink stamped fare/stage/date/serial in `hideLabelPrompt`.
- **`great_war` (All 6 exhibits) — 3 fix records (`gw1_04, gw1_05, gw1_06` clean):**
  - `gw1_01`: Removed unpictured rifle from `wallLabel`.
  - `gw1_02`: Changed `bearded ruler's` to `moustached ruler's` (clean-shaven chin on Kaiser Wilhelm II coin obverse).
  - `gw1_03`: Changed `rotating side turrets` to `side gun turrets` on fixed wooden blocks.
- **`great_war_part2` (All 6 exhibits) — 2 fix records (`gw2_01, gw2_02, gw2_05, gw2_06` clean):**
  - `gw2_03`: Fixed 26 mm `scale` coin comparison (27.3 mm 50p coin, not smaller than 24.5 mm 10p).
  - `gw2_04`: Set `lightBackdrop: false` on cool medium-grey studio backdrop.

### Leg 3 — Cold War & GCSE Wings (30 Exhibits)
- **`cold_war` (All 6 exhibits) — 1 fix record (`cw_01..03, cw_05..06` clean):**
  - `cw_04`: Re-routed transatlantic waypoints cleanly through North Sea, Dover Strait, English Channel, Western Approaches, and New York Bight.
- **`cme_new` (All 6 exhibits) — 0 fixes applied** (all 6 exhibits verified visually & geographically clean).
- **`edexcel_medicine` (All 6 exhibits) — 1 fix record (`edmed_01..04, edmed_06` clean):**
  - `edmed_05`: Corrected `wallLabel` so white penicillin powder rests at the rounded base of the ampoule rather than inside the empty top sealed tip.
- **`eee` (All 6 exhibits) — 4 fix records (`eee_03, eee_06` clean):**
  - `eee_01`: Shifted Channel departure waypoint south of the Isle of Wight and routed New York approach south of Long Island.
  - `eee_02`: Replaced overland East Anglia leg with Strait of Dover and open North Sea waypoints.
  - `eee_04`: Set `lightBackdrop: false` on uniform grey Rijksmuseum background and fixed `above a crowned shield`.
  - `eee_05`: Cleared Isle of Wight and Long Island on Atlantic waypoints.
- **`weimar_nazi_germany` (All 6 exhibits) — 2 fix records (`wng_01..04` clean):**
  - `wng_05`: Distinguished cursive red-brown motto from dark Gothic `W.H.W. 1935/36` lettering in `alt`.
  - `wng_06`: Corrected `over 'REISEPASS'` to `beside 'REISEPASS'` in `alt`.

### Leg 4 — KS2 Waves 12–14 (34 Exhibits)
- **`ks2_ww2` (`ks2ww2_01, 02, 05, 06`) — 0 fixes applied** (all 4 verified clean).
- **`ks2_ancient_egypt` (All 6 exhibits) — 0 fixes applied** (all 6 verified clean; verified `ks2egypt_05` & `ks2egypt_06` Mediterranean–Gibraltar–Atlantic curves clear land).
- **`ks2_stone_to_iron_age` (All 6 exhibits) — 3 fix records (`ks2_s2i_01, 04, 06` clean):**
  - `ks2_s2i_02`: Cleaned `location.place` to `Scotland (exact site unrecorded)`.
  - `ks2_s2i_03`: Clarified 2 of 3 Folkton Drums sit on acrylic blocks while the smallest rests on the shelf.
  - `ks2_s2i_05`: Changed `D-shaped` to `crescent-shaped` in `alt` and `wallLabel`.
- **`ks2_romans` (All 6 exhibits) — 1 fix record (`ks2rom_01, 03..06` clean):**
  - `ks2rom_02`: Set `lightBackdrop: false` on dim warm taupe display surface.
- **`ks2_ancient_greece` (All 6 exhibits) — 3 fix records (`ks2ag_02, 04, 06` clean):**
  - `ks2ag_01`: Updated `alt` and `hideLabelPrompt` to reflect the cropped top stem (removing references to an unpictured sealed neck and spout).
  - `ks2ag_03`: Changed `repair pin` to `flat metal repair`.
  - `ks2ag_05`: Added waypoints rounding Capo Passero off Sicily and North Foreland into the Thames Estuary.
- **`ks2_anglo_saxons_vikings` (All 6 exhibits) — 1 fix record (`ks2asv_01..05` clean):**
  - `ks2asv_06`: Set `lightBackdrop: false` on full-bleed Bayeux linen scan and updated onlooker count in `alt` from 4 to 5.

### Leg 5 — KS2 Waves 15–17 (36 Exhibits)
- **`ks2_early_islamic_baghdad` (All 6 exhibits) — 3 fix records (`ks2baghdad_03..05` clean):**
  - `ks2baghdad_01`: Updated `hideLabelPrompt` (`cross-hatched teardrop shapes`, not cross-hatched leaves).
  - `ks2baghdad_02`: Fixed singular `a side carrying loop` on the left (right lug lacks ring).
  - `ks2baghdad_06`: Changed `graduated degree rim` to `engraved graduated degree band`.
- **`ks2_maya_civilisation` (All 6 exhibits) — 2 fix records (`ks2maya_01, 03, 05, 06` clean):**
  - `ks2maya_02`: Removed inaccurate `smooth` claim for both forearms where the left forearm shows weathered grain.
  - `ks2maya_04`: Replaced `carved round ear` with `raised round snout disc`.
- **`ks2_kingdom_of_benin` (All 6 exhibits) — 3 fix records (`ks2benin_03..05` clean):**
  - `ks2benin_01`: Distinguished ribbed arches above the eyes from lower short tusk stumps.
  - `ks2benin_02`: Fixed `broken top-left corner`, `two shield-bearing guards and two attendants`, and inserted `[1.6, 51.4]` offshore East Kent before the Thames Estuary.
  - `ks2benin_06`: Removed unpictured `slotted hollow rattle chamber` claim from front-view description/prompt.
- **`ks2_crime_and_punishment` (All 6 exhibits) — 3 fix records (`ks2cp_03..05` clean):**
  - `ks2cp_01`: Aligned `hideLabelPrompt` and `wallLabel` to the inverted T-shaped cutout visible in `alt`.
  - `ks2cp_02`: Fixed literal lower-band transcription in `alt` (`...ELVV...` for `ÆTHELVVLF R`).
  - `ks2cp_06`: Set `lightBackdrop: false` on warm buff historic archival card.
- **`ks2_victorian_britain` (All 6 exhibits) — 0 fixes applied** (all 6 verified clean).
- **`ks2_local_history_detective` (All 6 exhibits) — 3 fix records (`ks2lhd_01, 03, 04` clean):**
  - `ks2lhd_02`: Set `isDocumentaryPhoto: false` on close-up plaque photo.
  - `ks2lhd_05`: Upgraded war-dead Durham Light Infantry battlefield cross memorial to `tone: 'solemn'`, cleared `hideLabelPrompt` and `connected`, set `isDocumentaryPhoto: false`, and adjusted poppy wreaths placement wording.
  - `ks2lhd_06`: Removed `ks2lhd_05` cross-link from `connected[]`.

---

## Verification Gate Sign-Off
All 5 audit legs passed `node scripts/audit_museum_v2.cjs` after fixes, followed by full `npm run build`, `npm run audit:privacy`, `node scripts/verify_sanitization.cjs`, and visual `dist/` screenshot inspection.
