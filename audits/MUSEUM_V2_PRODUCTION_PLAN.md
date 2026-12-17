# HistoryStep Museum V2 — Production Architecture, Guardrails & Phased Migration Plan

**Status:** Locked Specification (Prototype V2.3 verified at `public/museum_v2_prototype.html`; live production untouched)  
**Design Principles:** Pure museum curiosity first; zero worksheet/gamification clutter; 100% epistemic honesty; zero third-party network pings; gradual curated rollout with zero AI-template drift.

---

## 1. Zero-Ping Production Cartography (Cloudflare R2 + Protomaps PMTiles)

The V2.3 prototype uses CARTO Dark Matter tiles locally for fast visual testing. Before shipping to `historystep.co.uk`, we replace external tile calls with a 100% self-hosted stack:

1. **Packages:** Add `maplibre-gl` and `pmtiles` (`pmtiles.Protocol`) to `package.json`, dynamically imported *only* when a user opens `World Map` or `Journey Map` (zero bundle cost on `Galleries` or `Timeline`, and zero background tile downloads on mobile).
2. **Borderless Physical Dark Basemap (`.pmtiles` on R2):**
   - Extract a compact dark-museum Protomaps planet extract (`zoom 0–6` global + `zoom 7–9` UK/Europe/Eastern US corridors, ~35–55 MB) and upload once to `https://media.historystep.co.uk/maps/historystep_museum_dark_v1.pmtiles`.
   - **Strip modern 21st-century national border lines** from the style JSON—keep clean physical geography (coastlines, oceans, major rivers, subtle landmass shading) so 983 CE or 1750s objects never sit inside anachronistic post-1947/post-1991 borders.
3. **Privacy & Chromebook Compliance:** Zero requests to CARTO, OpenStreetMap, Google, or Mapbox (`npm run audit:privacy` stays 100% green). If a managed school Chromebook disables WebGL, `Journey Map` degrades automatically to the interactive **Stop-by-Stop Biography Timeline** with zero blank map boxes.

---

## 2. Locked Curatorial & Historical Guardrails (11 Mandatory Rules)

Every object migrated into Museum V2 must satisfy all 11 rules (enforced by a new automated gate `scripts/audit_museum_v2.cjs`):

1. **Two-Speed Reading Hierarchy (Serrell & V&A Standard):** Open straight onto the photograph + one active-voice wall label starting with what is physically visible (`50–65w` KS3/GCSE; `40–55w` KS2; hard ceilings `70w` / `55w`). Keep accession codes in the museum pill, never inside spoken wall-label prose.
2. **Zero Fixed Headings / Zero Boilerplate:** Bespoke `<details>` chapters (`Go Deeper`) use titles unique to that object. Ban `"What This Object Can’t Prove"`, `"Unidentified Excavation Find"`, and `"See / Think / Wonder"` walls.
3. **Cite-or-Silence Verified Provenance Only:** Never plot a general trade network as a numbered stop on an individual object’s personal journey unless its museum record confirms that exact object was there (e.g., Met `39.40.127.61` was minted in Bukhara and excavated at Nishapur—wider Viking Gotland hoards belong in a *Go Deeper* chapter, not as a fake stop on this coin).
4. **Honest Uncertainty & Approximate Halos (“Koh-i-Noor Rule”):** Where an origin or transfer is uncertain or disputed, render a soft translucent **approximate region halo** (`uncertainty: 'approximate' | 'disputed'`) instead of a sharp pinpoint, and state plainly what is known vs unrecorded. Track **physical alterations** (snipped, defaced, re-cut, rusted, restored) alongside movement.
5. **Real Maritime Waypoints & Dashed Uncertainty Lines:** Sea routes MUST pass through real ocean waypoints (`waypoints: [[lng, lat], ...]`) and never cut overland across continents. Use **dashed lines** for typical historical trade routes (*“Typical 18th-century sea route — exact ship unrecorded”*) and **solid lines** only for documented transfers. Single-site objects set `journey: null` and omit the `Journey Map` tab.
6. **Plain-English Route Labelling:** Gold = `Object’s Journey`; Blue = `Designs & Materials Sent In`, reinforced with frosted inline map callout pills and chronological Blue-then-Gold ordering in the biography panel.
7. **Provenance & Acquisition Honesty:** On colonial-era, imperial, or contested objects (e.g., Benin Bronzes, Koh-i-Noor, Empire units), state factually and calmly how the object reached its current museum, use dual/indigenous place names where appropriate, and present contested ownership viewpoints neutrally.
8. **Database vs Museum Tagging (`institutionType`):** Distinguish physical museums (`🏛️`) from recording databases (`🗂️ Recorded via Portable Antiquities Scheme`) so pupils are not misled into thinking a database is a visitable building.
9. **Human-Scale Tag (`scale`) & Honest Photo Framing:** Every exhibit carries a quiet human-scale note (`18 mm wide — smaller than a 5p coin`, `3.2 m tall — taller than a doorway`). Light-backed studio photos sit on warm archival rag-board mats (`lightBackdrop: true`); dark/in-situ photos remain frameless; documentary photos carry a quiet `Archival Photograph` tag.
10. **Emotional Tone & Solemn Archival Exhibits (`tone: 'standard' | 'solemn'`):**
    - `tone: 'solemn'` is an **invisible internal flag** (never printed as a self-conscious badge on screen). It quietly hides `Hide Label` and omits `Connected Objects Across History` completely so solemn exhibits stand alone with quiet space.
    - **The Shoah (Revised V2 Policy — UCL / IHRA / Yad Vashem Aligned):** `the_shoah` remains **permanently excluded from all gamification, Blitz unlocks, badges, `Hide Label`, and KS2 views**. However, because Museum V2 removes gamification completely, `the_shoah` *may* include a dedicated, solemn archival collection (`tone: 'solemn'`, KS3/GCSE only) focused strictly on **pre-war Jewish life, spiritual/cultural survival, resistance, and individual human testimony** (zero perpetrator or dehumanising atrocity imagery, zero cross-links to other objects).
11. **KS2 Register & Safeguarding Fence:** When `isKs2ActiveContext()` is active (Staff Mode OFF), filter out all KS3/GCSE exhibits, strip KS3/GCSE links from `lessons[]`, hide KS3/GCSE `connected[]` cards, and keep KS2 journeys strictly simple (max 3 stops, plain labels, no dual-colour streams).

---

## 3. Wrapper-Safe V2 Data Architecture & Automated Gate

Keep `src/data/unit_relics.js` and `src/data/unit_relics_ks2.js` intact during phased rollout and layer curated V2 wing sidecars on top (`src/data/museum_v2/wing_*.js`). Unmigrated exhibits render cleanly through a lightweight V2 adapter (mapping existing `placard` to the wall label and omitting fake maps) so all 186 exhibits remain live without breakage.

**Automated Gate (`scripts/audit_museum_v2.cjs`):**
- Verifies wall-label word ceilings (`<= 70w` KS3/GCSE, `<= 55w` KS2) and zero banned V1 boilerplate.
- Verifies every `image` exists locally, has descriptive Eyes-First `alt` text, and is commercial-cleared in `scripts/master_rights_database.json`.
- Verifies every `lessons[]` (`unitId`, `lessonIndex`) exists in `data/<unitId>.json` and enforces KS2 safeguarding isolation.
- Verifies every `solemn` exhibit has `Hide Label` disabled and zero `connected[]` cross-links.
- Tracks object-by-object Eyes-First & provenance verification in `MUSEUM_V2_CURATION_TRACKER.md` (small batches of 10–15 objects signed off before merging; never mass-batching 186 objects at once).
- Supports an opt-in `?museum=v2` live preview flag during Wave 0–1 so you can test live lesson links inside the real app while pupils keep the stable current Museum until curated wings are ready.

---

## 4. Phased Curated Migration Waves

| Wave | Scope | Objects | Key Deliverables |
| :--- | :--- | :---: | :--- |
| **Wave 0 (Infra)** | Self-hosted borderless PMTiles on R2 + live `src/engine/museum_v2.js` + `audit_museum_v2.cjs` | 10 pilot | Zero third-party map pings; live 10-object V2 engine + graceful fallback for remaining 176 |
| **Wave 1** | **Wing 1: Power & Protest** + **Trade & Empire** flagship curation | ~24 | Hand-written V&A wall labels, bespoke chapters, human-scale tags, multi-KS bridges, verified provenance |
| **Wave 2** | **Everyday Life** + **Science & Health** (KS3 & GCSE) | ~45 | Full V2 curation + cross-century connections |
| **Wave 3** | **Remaining KS3 & GCSE + Solemn Shoah Archival Witness** | ~50 | Completes 100% of KS3 & GCSE collections with strict `tone: 'solemn'` dignity rules |
| **Wave 4** | **KS2 Primary Museum (72 objects)** | 72 | Dedicated 40–55w KS2 register, max-3-stop maps, KS2-fenced lesson bridges |
| **Wave 5 (Audio/Video)** | **60s Object Stories (`source_tour_engine.js`)** | Top 20–30 first | Lazy-loaded `public/data/source_tours/museum_objects.json` plugging into `▶ 60s Story` |
