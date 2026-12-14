# Deep Research: Homepage Unit Card Presentation & Visual Grammar (Single Museum Plate vs. Diptych)

> **Date:** 2026-12-14  
> **Scope:** Companion research to [deep_research_home_dashboard_ux.md](file:///c:/Projects/the-history-revision-hub/.agents/deep_research_home_dashboard_ux.md) (which addressed macro dashboard layout, progressive filtering, and right-rail ergonomics). This brief evaluates **card-level visual grammar** across all 58 HistoryStep curriculum units: whether workbook-style dual-perspective diptychs belong on homepage cards, how badge overlays affect visual legibility, and what curatorial ethics govern unit cover selection.

---

## 1. Executive Question & Core Thesis

HistoryStep's printed pupil workbooks use **dual-perspective diptych covers** to signal historical tension before a pupil opens page 1 (*conquest vs. resistance*, *democracy vs. dictatorship*, *monarch vs. parliament*). The strategic question is whether that same diptych grammar should be brought onto the **58-unit homepage dashboard**, or whether a homepage card does a fundamentally different cognitive job.

**Core Thesis:**  
A **workbook cover** and a **homepage navigation card** perform two distinct cognitive tasks:
1. A **workbook cover** is a single held object designed for slow contemplation (*"What tension drives this 12-lesson enquiry?"*).
2. A **homepage card** inside a 3-column, 58-unit scrollable catalogue is a **navigation and recognition anchor** (`< 300ms` pre-attentive visual identification: *"There is Medicine"*, *"There is Cold War"*, *"There is The Shoah"*).

Crucially, **two separate problems** are currently conflated on the HistoryStep homepage:
- **Structural UI crowding:** The current `130px` image banner carries **three overlaid UI controls** (`stage pill` top-left, `📌` pin circle top-right, `▶ TRAILER` badge bottom-right), shrinking the unobstructed artwork to a cramped central ribbon.
- **Visual representation of dual-axis enquiries:** Units built around two colliding forces (*American West*, *USA: Civil Rights & Vietnam*, *Weimar & Nazi Germany*, *Second British Empire & Decolonisation*, *Cleopatra: Rome & Egypt*) strain any single uncaptioned image—often defaulting to either the conqueror/perpetrator's gaze or half the syllabus.

Lifting the overlaid badges **off the artwork** solves the crowding problem immediately under **any** visual model. Once the plate can breathe, the architectural choice narrows cleanly to **Model A (Calm Single-Image Grid + Diptych Inside Unit Home)** versus **Model B (Selective "Tension Diptychs" on Dual-Axis Cards)**.

---

## 2. Evidence Pillar 1 — Perceptual Psychology & Card-Grid UX

Findings from **Nielsen Norman Group (NN/g)** eye-tracking and card-grid usability research highlight why visual discipline determines scannability across large catalogues:

* **Scanning over reading:** Web users rarely read grid items sequentially; they scan for predictable horizontal/vertical alignment lines, clean figure-ground boundaries, and front-loaded titles.
* **Image-text interference:** Overlaying badges and text directly over complex photographic textures creates variable contrast failure and forces the visual cortex to separate UI chrome from historical scene content simultaneously.
* **Uniformity vs. jitter:** NN/g recommends separating imagery from metadata whenever possible—placing tags, badges, and buttons in dedicated structural bands rather than floating over the image—so the thumbnail serves purely as a visual hook while the card header/body serves as a predictable scanning anchor.
* **Single primary destination:** Limiting each card to clear metadata hierarchy (stage label → visual hook → serif title → enquiry question → lesson count & action) reduces visual fatigue and accidental misclicks.

**Application to HistoryStep:**  
Currently, `src/views.js` renders a `130px`-tall `.module-card-img` container with three floating `position: absolute` controls (`module-card-corner-badge`, `hh-card-pin-btn`, `module-card-trailer-badge`). Moving the stage badge and pin button into a slim `28px` top metadata bar *above* the plate—and relocating the `Trailer` indicator to the card footer beside `12 Lessons`—doubles the clean visual breathing room without expanding card height or losing a single piece of information.

---

## 3. Evidence Pillar 2 — SEND, Dyslexia & Cognitive Load Theory

Aligning with the **British Dyslexia Association (BDA) Style Guide**, **Sweller's Cognitive Load Theory**, and **Paivio's Dual Coding Theory**:

* **Extraneous cognitive load at scale:** Turning 58 course thumbnails into 116 competing half-frames (a universal diptych grid) multiplies edge boundaries, horizon lines, and colour transitions across a single viewport. For pupils with dyslexia, ADHD, or visual-stress sensitivities, high-frequency visual fragmentation increases crowding and slows visual search.
* **Consistency and resting places:** BDA guidance stresses predictable card anatomy, generous negative space, off-white/soft-neutral card surfaces (`#ffffff` on `#f1f5f9`), and strict elimination of decorative visual noise.
* **Strategic Dual Coding:** Images earn their space when they reinforce mental schema for a topic immediately alongside the title and enquiry question. When a single iconic scene (*Sargent's Gassed*, *Coalbrookdale by Night*, *Catalan Atlas Mansa Musa*, *a pre-war Jewish family portrait*) anchors schema cleanly, splitting it in two dilutes affective resonance and forces unnecessary visual parsing.

---

## 4. Evidence Pillar 3 — Museum & EdTech Benchmarks

Major cultural institutions (**The British Museum**, **Tate**, **The Metropolitan Museum of Art**, **Smithsonian**) and UK curriculum leaders (**BBC Bitesize**, **Oak National Academy**) treat catalogue cards as a **"bounded visual promise"** powered by **progressive disclosure**:

* **Index cards promise; entry pages unpack:** On collection index pages, museums use clean, uninterrupted object frames with minimal metadata beneath (`Title`, `Date/Culture`, `Medium`). Curatorial context, opposing interpretations, and provenance essays are disclosed *after* the user clicks into the object or exhibition page.
* **Consistent aspect ratio discipline:** Strict uniform grid heights avoid staggered masonry jitter. While museums sometimes use blurred sidebars for mismatched tall artefacts, HistoryStep's recent ratio audit proved that replacing portrait/square `homepage_background` images (`ratio <= 1.18`) with authentic landscape plates (`ratio >= 1.35`) eliminates dark sidebars completely.
* **UK EdTech restraint:** Oak National Academy and BBC Bitesize keep course tiles visually calm, reserving multi-layered conceptual graphics and comparative stimuli for inside the chosen unit workspace.

---

## 5. Evidence Pillar 4 — History Education, Multiperspectivity & Visual Ethics

Pedagogical scholarship from the **Historical Association (HA)**, **UCL Institute of Education (Centre for Holocaust Education)**, and **Christine Counsell** stresses that textbook covers and course tiles function as **uncaptioned meta-narratives**—implicitly telling pupils *whose story counts* before teaching begins:

1. **The "Visual Turn" & Framing:** An uncaptioned cover photograph does not arrive neutral; it selects a lens, a protagonist, and an emotional register.
2. **Audit of Gaze & Representation Risks in HistoryStep's 58-Unit Catalogue:**
   * **Perpetrator gaze (`weimar_nazi_germany`):** Currently displays a Nazi parade with swastika banners and Hitler saluting—centring regime spectacle rather than Weimar's fragile democracy or civilian experience. By contrast, `the_shoah` (a dignified pre-war Jewish family portrait) exemplifies UCL Holocaust Education's ethical standard of centring human life over perpetrator imagery.
   * **Colonial / settler gaze (`american_west`, `second_british_empire`, `australia`):** `american_west` shows Promontory Summit 1869 ("Golden Spike" Manifest Destiny triumphalism) with zero Indigenous presence; `second_british_empire` shows Walter Crane's 1886 *Imperial Federation* propaganda map with zero anti-colonial agency; `australia` shows Francis Fowkes's 1788 British survey of Sydney Cove.
   * **Orientalist anachronism (`ocr_cleopatra`):** Currently shows Alma-Tadema's 1883 Victorian painting (*Antony and Cleopatra*), inadvertently reinforcing the exact exoticised fantasy the OCR prescribed-source enquiry interrogates.
   * **Four duplicate image pairs across boards:** `anglo_saxon_norman` / `aqa_norman_england` (identical Bayeux charge), `migrants_britain` / `aqa_migration_empires` (identical *HMT Empire Windrush*), `eee` / `aqa_elizabethan_england` (identical Armada Portrait), and `crime_punishment` / `ks2_crime_and_punishment` (identical sky-heavy Old Bailey finial).
   * **Narrow British/chronological slice on broad enquiries:** `interwar_ww2` (Spitfire pilot only), `aqa_america_opportunity` (1920s Ford assembly line only, omitting inequality/civil rights).
   * **Aesthetic outlier (`ks2_romans`):** Modern daylight re-enactor photo sitting alongside museum-grade ancient photography across the rest of KS2.
3. **The Geometric Case *For* Selective Diptychs:**  
   Interestingly, splitting a `~280px × 148px` card banner down the middle creates **two `~139px × 148px` near-square/portrait panels**. Many of history's highest-impact primary sources—portraits (Sitting Bull, Queen Victoria, Gandhi), vertical posters, and ancient marble busts (Cleopatra VII, Augustus)—naturally fit a `~0.9–1.1` vertical panel without awkward wide cropping.

---

## 6. Comparative Decision Matrix

| Dimension | Current Baseline | **Model A: Calm Single Plate + Unit Home Diptych Hero** | **Model B: Selective "Tension Diptychs" on Dual-Axis Units** | **Model C: Universal 58/58 Diptychs** |
|---|---|---|---|---|
| **Badge Placement** | 3 pills overlaid on image | **Lifted off image** (slim top bar + footer) | **Lifted off image** (slim top bar + footer) | Lifted off image |
| **Visual Calm & `<300ms` Scanning** | Moderate (badges crowd art) | **Highest** (58 crisp museum plates, zero visual fragmentation) | **High–Moderate** (calm where single, structured tension on ~8–12 dual-axis cards) | **Low** (116 mini-frames create mosaic noise) |
| **BDA / SEND Cognitive Load** | Moderate | **Optimal** (consistent figure-ground simplicity) | **Good** if limited strictly to matched tonal pairs | **Poor** (excess visual edges/crowding) |
| **Multiperspectivity at First Glance** | Weak on dual-axis units | **Relies on careful single-plate curation**; diptych unfolds cleanly on Unit Home entry | **Strongest upfront** (explicitly visualises *Settlers vs. Plains Indians*, *Weimar vs. Nazi*, *Empire vs. Anti-Colonialism*, *Civil Rights vs. Vietnam*) | Forced even on single-anchor units |
| **Art-Direction Effort** | Low | **Low–Moderate** (audit ~10–14 single plates) | **High** (each pair must share tonal/palette harmony to avoid collage clash) | Very High (58 pairs) |
| **Impact on Iconic Single Units** | Preserved (*Shoah*, *Gassed*) | **Maximised** (*Shoah* breathes unencumbered) | **Maximised** (*Shoah* stays single frame) | Weakened (splits emotional anchors) |

---

## 7. Practical Art-Direction Guardrails (Recommended Next Standards)

Regardless of whether HistoryStep adopts **Model A** or **Model B**:

1. **Always lift UI badges off the artwork:** Move the stage pill and `📌` pin into a crisp `28px` card header strip above the image, and move `▶ Trailer` / `Archival Context` into the card footer next to lesson count. This immediately upgrades all 58 cards with zero pedagogical downside.
2. **Never use universal diptychs (reject Model C):** Solemn, cohesive, or single-anchor units (*The Shoah*, *Great War Part 2*, *Industrial Revolution*, *Medieval World Connected*, *Ancient Egypt*, *Benin*) are stronger as one uninterrupted museum plate.
3. **Enforce Tonal-Cohesion Discipline if adopting Model B (Selective Diptychs):**  
   * Only pair sources that share visual temperature/medium (e.g., **sepia + sepia** for *Sitting Bull* + *Promontory 1869*; **B&W archival + B&W archival** for *Weimar Assembly* + *Nuremberg* or *Queen Victoria* + *Gandhi*; **marble + marble** for *Cleopatra* + *Augustus*).
   * Avoid mixing black-and-white photos with saturated modern colour photos inside the same split card, which makes the card look like a web collage rather than an editorial plate.
   * Separate halves with a clean **`2px` solid `#ffffff` hairline** (never a jagged diagonal or heavy black border).
4. **If adopting Model A, invest deeply in Unit Home Hero Diptychs + Ethical Single-Plate Curation:**  
   * Swap the remaining gaze/anachronism/duplicate outliers (`ocr_cleopatra` → *Temple of Edfu*; `american_west` → *Lakota Camp on the Plains*; `weimar_nazi_germany` → *1919 Weimar National Assembly*; `ks2_romans` → *Roman museum mosaic/Hadrian's Wall*).
   * Render the full two-perspective workbook diptych (with short primary captions beneath each half) across the wide **Unit Home Hero** banner once a pupil enters the unit.
