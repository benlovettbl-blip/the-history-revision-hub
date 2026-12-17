# Museum V2 Curation Tracker (`historystep.co.uk`)

> **Architecture Reference:** [`audits/MUSEUM_V2_PRODUCTION_PLAN.md`](audits/MUSEUM_V2_PRODUCTION_PLAN.md)
> **Live Default Route:** `/?view=museum` (Full Museum) · `/?view=museum&unit=<unit_id>` (Single-Unit 6-Object Mode) · `?museum=v1` emergency rollback preserved
> **Automated Gate:** `npm run audit:museum-v2` (`scripts/audit_museum_v2.cjs`)
> **Status Legend:** `✅ Curated & Verified` · `🕯️ Curated Solemn Archival Wing`

---

## Summary Progress

- **Total Museum Units:** 32 units (192 curated exhibits across KS2, KS3, GCSE & `the_shoah`)
- **Live Status:** ✅ **Museum V2 Live by Default** (Borderless Natural Earth atlas on R2 `media.historystep.co.uk/maps/`, `museum_v2` live engine, `audit_museum_v2.cjs` gate)
- **Curated V2 Exhibits:** **192 / 192 (`100%` across Waves 0–17 + Wave 9 Solemn Wing)**
- **Graceful V1 Fallback Exhibits:** 0 / 192 (`100%` bespoke curation)
- **Active Invisible `tone: 'solemn'` Protections:** `iww2_06` (*Stopped Wristwatch*), `wng_06` (*Siegfried Jacobsberg J-Stamped Passport*), and all 6 exhibits in `the_shoah` (`shoah_01`–`shoah_06`)

---

## Wave 2 — Full Unit Completions (`first_british_empire` 6/6 & `water_and_sanitation` 6/6)

| Exhibit ID | Unit (`unit_id`) | Key Stage | V2 Curation Status | Special Safeguards / Notes |
|---|---|---|---|---|
| `fbe_02` | `first_british_empire` | KS3 | ✅ Curated & Verified | James II Gold Guinea (1686) · Gold Coast → Tower Mint offshore sea lane, RAC emblem |
| `fbe_03` | `first_british_empire` | KS3 | ✅ Curated & Verified | Georgian Silver Sugar Tongs · England → LACMA, tea-table sugar & Queen Nanny’s Maroons |
| `fbe_04` | `first_british_empire` | KS3 | ✅ Curated & Verified | Stamp Act Repeal’d Teapot · Staffordshire/Derbyshire → Salem, North Atlantic pottery trade |
| `fbe_05` | `first_british_empire` | KS3 | ✅ Curated & Verified | Continental Currency Half-Dollar (1776) · rag-board mat, Philadelphia → St. Louis |
| `fbe_06` | `first_british_empire` | KS3 | ✅ Curated & Verified | East India Sugar Boycott Bowl · Bristol glass → British Museum, 1833 £20m compensation context |
| `was_01` | `water_and_sanitation` | KS3 | ✅ Curated & Verified | Roman Bronze Bathhouse Strigil · rag-board mat, Roman Cyprus → The Met |
| `was_02` | `water_and_sanitation` | KS3 | ✅ Curated & Verified | Medieval Bronze Lion Aquamanile · Northern Europe → The Met, KS3 + GCSE `edexcel_medicine` links |
| `was_03` | `water_and_sanitation` | KS3 | ✅ Curated & Verified | Early Modern Plague Pomanders · London (`journey: null`), KS3 + GCSE `edexcel_medicine` links |
| `was_04` | `water_and_sanitation` | KS3 | ✅ Curated & Verified | Heavy Pewter Chamber Pot · London (`journey: null`), cesspools to Bazalgette’s sewers, KS3 + GCSE links |
| `was_05` | `water_and_sanitation` | KS3 | ✅ Curated & Verified | Dr Sutton’s Binocular Microscope · Whitechapel (`journey: null`), Snow to Koch, KS3 + GCSE links |

---

## Wave 1 — Full Unit Completions (`us_civil_rights` 6/6 & `medieval_world_connected` 6/6)

| Exhibit ID | Unit (`unit_id`) | Key Stage | V2 Curation Status | Special Safeguards / Notes |
|---|---|---|---|---|
| `uscr_01` | `us_civil_rights` | KS3 | ✅ Curated & Verified | Green Book (1954) · single-site archival edition (`journey: null`), KS3 + GCSE `usa` links |
| `uscr_03` | `us_civil_rights` | KS3 | ✅ Curated & Verified | Greensboro Lunch Counter · `Greensboro` → `Smithsonian NMAH`, KS3 + GCSE `usa` links |
| `uscr_04` | `us_civil_rights` | KS3 | ✅ Curated & Verified | March on Washington Programme · rag-board mat, pocket crease, women fighters note, KS3 + GCSE `usa` links |
| `uscr_05` | `us_civil_rights` | KS3 | ✅ Curated & Verified | Voting Rights Act Signing Pen · US Capitol (`journey: null`), Ethel L. Payne + literacy tests |
| `uscr_06` | `us_civil_rights` | KS3 | ✅ Curated & Verified | Bristol Omnibus Ticket · `Bristol` (`journey: null`), `us_civil_rights` + `post_war_britain` links |
| `mwc_01` | `medieval_world_connected` | KS3 | ✅ Curated & Verified | Fatimid Glass Coin Weight · `Cairo / Fustat` → `The Met` (provenance-only 2 stops) |
| `mwc_03` | `medieval_world_connected` | KS3 | ✅ Curated & Verified | Port Saint Symeon Bowl · `Antioch Port` → `The Met` (provenance-only 2 stops) |
| `mwc_04` | `medieval_world_connected` | KS3 | ✅ Curated & Verified | Tellem Woven Fibre Garment · `Bandiagara Escarpment` → `The Met` (provenance-only 2 stops) |
| `mwc_05` | `medieval_world_connected` | KS3 | ✅ Curated & Verified | Sapi–Portuguese Ivory Saltcellar · Atlantic sea lanes (`Designs Sent In` vs `Object’s Journey`), approx. Europe halo |
| `mwc_06` | `medieval_world_connected` | KS3 | ✅ Curated & Verified | Money Cowrie Shells · Shanghai Museum specimen (`journey: null`, wider network in *Go Deeper*) |

---

## Wave 0 — Live Pilot Exhibits (10 Curated Objects Across 9 Units)

| Exhibit ID | Unit (`unit_id`) | Key Stage | V2 Curation Status | Special Safeguards / Notes |
|---|---|---|---|---|
| `mwc_02` | `medieval_world_connected` | KS3 | ✅ Curated & Verified | Bukhara Mint → Nishapur → The Met (provenance-only 3 stops) |
| `med_eng_01` | `medieval_england` | KS3 | ✅ Curated & Verified | Single-site Bayeux cathedral (`journey: null`) |
| `fbe_01` | `first_british_empire` | KS3 | ✅ Curated & Verified | Two-route Palampore (Designs & Materials Sent In vs Object’s Journey) + Indian Ocean sea waypoints |
| `was_06` | `water_and_sanitation` | KS3 | ✅ Curated & Verified | Multi-KS live lesson bridge (`water_and_sanitation` + GCSE `edexcel_medicine`) |
| `aor_06` | `age_of_revolutions` | KS3 | ✅ Curated & Verified | Single-site Epsom Downs / Museum of London (`journey: null`) |
| `iww2_02` | `interwar_ww2` | KS3 | ✅ Curated & Verified | Anderson Shelter (Steelworks + London) |
| `iww2_06` | `interwar_ww2` | KS3 | ✅ Curated & Verified | Invisible `tone: 'solemn'` (zero Hide Label, zero Connected Objects) |
| `uscr_02` | `us_civil_rights` | KS3 | ✅ Curated & Verified | Bus No. 2857 (`Pontiac` → `Montgomery` → `Dearborn`) + KS3 & GCSE `usa` links |
| `ks2ww2_03` | `ks2_ww2` | KS2 | ✅ Curated & Verified | KS2-fenced links & <= 55w wall label |
| `ks2ww2_04` | `ks2_ww2` | KS2 | ✅ Curated & Verified | KS2-fenced links & <= 55w wall label |

---

## Phased Curation Waves (2 Units / 12 Objects per Wave)

### KS3 Curriculum Units (15 Core + 4 Additional Active Museums = 19 Units, 114 Objects)

| Wave | Unit A (`unit_id`) | Unit B (`unit_id`) | Curated / Total | Target Milestones |
|---|---|---|---|---|
| **Wave 1** | `us_civil_rights` (6/6 ✅) | `medieval_world_connected` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified |
| **Wave 2** | `first_british_empire` (6/6 ✅) | `water_and_sanitation` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified |
| **Wave 3** | `interwar_ww2` (6/6 ✅) | `age_of_revolutions` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified (`iww2_06` solemn) |
| **Wave 4** | `medieval_england` (6/6 ✅) | `monarchy_religion_power` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified |
| **Wave 5** | `industrialisation_and_empire` (6/6 ✅) | `second_british_empire` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified |
| **Wave 6** | `australia` (6/6 ✅) | `post_war_britain` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified |
| **Wave 7** | `great_war` (6/6 ✅) | `great_war_part2` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified |
| **Wave 8** | `cold_war` (6/6 ✅) | `cme_new` (GCSE, 6/6 ✅) | 12 / 12 | ✅ Curated & Verified |
| **Wave 9 (Solemn Wing)** | `the_shoah` (6/6 🕯️) | *(Dedicated 6-witness solemn wing)* | 6 / 6 | ✅ Curated & Verified (All 6 `tone: 'solemn'`, zero `Hide Label`, zero `Connected Objects`) |

### GCSE Dedicated Museum Units (4 Units = 24 Objects; `cme_new` paired in Wave 8)

| Wave | Unit A (`unit_id`) | Unit B (`unit_id`) | Curated / Total | Target Milestones |
|---|---|---|---|---|
| **Wave 10** | `edexcel_medicine` (6/6 ✅) | `eee` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified (cross-linked to `was_*`) |
| **Wave 11** | `weimar_nazi_germany` (6/6 ✅) | *(Solemn guardrails applied on `wng_06`)* | 6 / 6 | ✅ Curated & Verified (`wng_06` solemn) |

### KS2 Curriculum Units (12 Units = 72 Objects, Strict KS2 Safeguarding Fence)

| Wave | Unit A (`unit_id`) | Unit B (`unit_id`) | Curated / Total | Target Milestones |
|---|---|---|---|---|
| **Wave 12** | `ks2_ww2` (6/6 ✅) | `ks2_ancient_egypt` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified (`<= 55w` & KS2 fence) |
| **Wave 13** | `ks2_stone_to_iron_age` (6/6 ✅) | `ks2_romans` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified (`<= 55w` & KS2 fence) |
| **Wave 14** | `ks2_ancient_greece` (6/6 ✅) | `ks2_anglo_saxons_vikings` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified (`<= 55w` & KS2 fence) |
| **Wave 15** | `ks2_early_islamic_baghdad` (6/6 ✅) | `ks2_maya_civilisation` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified (`<= 55w` & KS2 fence) |
| **Wave 16** | `ks2_kingdom_of_benin` (6/6 ✅) | `ks2_crime_and_punishment` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified (`<= 55w` & KS2 fence) |
| **Wave 17** | `ks2_victorian_britain` (6/6 ✅) | `ks2_local_history_detective` (6/6 ✅) | 12 / 12 | ✅ Curated & Verified (`<= 55w` & KS2 fence) |

---

## Per-Exhibit Sign-Off Checklist (Run Before Merging Any Wave)

1. Run Eyes-First `read_file` verification on all unit images.
2. Confirm human scale (`scale`), `wallLabel <= 70w` (`<= 55w` KS2), zero generic headings, and `tone: 'solemn'` where needed.
3. Verify every journey stop is documentary-proven (no speculative merchant detours, real sea waypoints, `journey: null` for single-site / photo exhibits).
4. Register any new assets in `scripts/master_rights_database.json`.
5. Run `npm run audit:museum-v2`, `npm run build`, `npm run audit:privacy`, and `node scripts/verify_sanitization.cjs`.
