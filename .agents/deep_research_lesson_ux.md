# Deep Research: Lesson Page UX, Cognitive Load, and Dual Paper-Laptop Workflow Architecture for The History Revision Hub

> **Date:** 2026-12-06
> **Scope:** Lesson Page UX, Cognitive Load, Adaptive Hybrid Single-DOM Spine, 4-Persona Architecture & Dual Paper-Laptop SEND Workflow

---

Redesigning the core Lesson Page for *The History Revision Hub* requires solving three structural problems simultaneously:

- Permanent chrome currently consumes **21.2%–26.3%** of the pupil viewport and pushes Stage 1 narrative prose **70.9%–90.0%** down the first screenful.
- **110–154** visible controls across multi-coloured toolbars create high extraneous cognitive load.
- The **SEND Laptop Mode** both collides with the full-screen Classroom Spotlight modal and enables *"copy-paste-blank"* passivity when gap-filled sentence stems are pasted into open text boxes.

The recommended architecture — an **Adaptive Hybrid Single-DOM Spine** — cuts permanent sticky chrome by **70.7%–78.4%** (to **4.1%–7.0%** across desktop, laptop, and Smartboard, and **0%** during downward mobile reading), lifts Stage 1 prose **308–365px** higher into the upper half of the viewport, eliminates **seven duplicate entry points** while retaining **100%** of existing pedagogical features, and replaces **11 simultaneously expanded SEND text areas** with a non-occluding **Docked Writing Workspace** powered by a zero-API, three-tier graduated scaffolding engine.

Two evidentiary caveats shape this specification:

1. While cognitive load principles, sticky-header usability guidance, dyslexia typography rules, and paper-versus-digital mode effects rest on peer-reviewed studies and statutory UK guidance, no independent peer-reviewed UX benchmarks compare the internal lesson shells of UK EdTech platforms such as Oak National Academy, BBC Bitesize, Seneca Learning, or Khan Academy; platform comparisons therefore synthesize official product documentation and established classroom workflows alongside empirical literature.
2. Ofqual's December 2025 mode-effects review confirms that continuous scrolling disproportionately penalizes learners with lower working memory capacity, while noting limited empirical data isolating broader SEND digital response mechanisms—making live classroom observation and automated Playwright accessibility verification essential complements to theory.

---

## 1. Executive Summary and Target Viewport Pixel Budgets

Persistent navigation chrome shrinks the reading window through which learners build a spatial cognitive map of expository text. Primary Nielsen Norman Group usability guidance advises maximizing the content-to-chrome ratio—contrasting a healthy **13:1** ratio against an intrusive **2:1** layout—using opaque high-contrast sticky bars, preserving mobile `1 cm × 1 cm` tap targets and roughly `16 pt` text, and hiding mobile headers on downward scroll while sliding them back smoothly (`300–400 ms`) on upward scroll. Secondary UX design guides translate this principle into a practical ceiling of under **10%** of viewport height (typically `50–60px` on desktop and `44–50px` on mobile). *The History Revision Hub* currently operates at **2.8:1** on mobile (`26.3%` locked chrome) and **3.2:1** on `1280×800` school laptops (`23.9%` locked chrome) because a fixed global bar (`52–70px`) stacks above a two-row sticky lesson toolbar (`112–121px`)—and on mobile, above a third fixed `58px` bottom navigation bar.

To reclaim the viewport without deleting features, the global top bar (`48px`) must un-stick and scroll away naturally on lesson routes, leaving a single opaque `56px` **Unified Lesson Command & Stage Rail** on desktop and laptop, or a `48px` hide-on-scroll-down, reveal-on-scroll-up bar on mobile with the redundant fixed bottom 5-tab bar removed from immersive lesson pages. Integrating the Desk-Locator strip (*Textbook pp. 4–5 · Workbook p. 6*) directly inside a tightened `148px` Hero Banner, merging the `4px` reading progress bar into the sticky header's bottom border, and capping the Launchpad strip at `40px` pulls the opening sentence of Stage 1 from `y = 638px` up to `y = 330px` on desktop/laptop and from `y = 760px` up to `y = 395px` on mobile.

| Viewport & Persona | Metric | Current Live Page | Recommended Target | Net Improvement |
| :--- | :--- | :--- | :--- | :--- |
| **Desktop `1440×900` (Pupil / Home Reviser)** | Sticky Chrome Height | `191px` (`21.2%`) | `56px` (`6.2%`) | `-135px` (`-70.7%`) |
| **Desktop `1440×900` (Pupil / Home Reviser)** | Content-to-Chrome Ratio | `3.7:1` | `15.1:1` | Exceeds `13:1` benchmark |
| **Desktop `1440×900` (Pupil / Home Reviser)** | Stage 1 Prose Start (`y`) | `638px` (`70.9%`) | `330px` (`36.7%`) | `308px` higher above fold |
| **Desktop `1440×900` (Pupil / Home Reviser)** | Total Page Height / Controls | `4,980px` / `110` controls | `~4,200px` / `≤ 48` controls | `-56%` visible UI noise |
| **Laptop `1280×800` (Standard Pupil)** | Sticky Chrome Height | `191px` (`23.9%`) | `56px` (`7.0%`) | `-135px` (`-70.7%`) |
| **Laptop `1280×800` (Standard Pupil)** | Content-to-Chrome Ratio | `3.2:1` | `13.3:1` | Meets `13:1` benchmark |
| **Laptop `1280×800` (Standard Pupil)** | Stage 1 Prose Start (`y`) | `638px` (`79.8%`) | `330px` (`41.2%`) | Moves into upper half of screen |
| **Laptop `1280×800` (SEND Laptop Mode ON)** | Sticky Chrome Height | `191px` (`23.9%`) | `56px` (`7.0%`) | `-135px` (`-70.7%`) |
| **Laptop `1280×800` (SEND Laptop Mode ON)** | Total Page Height | `6,329px` (`7.9` screens) | `~4,250px` (`5.3` screens) | `-2,079px` (`-32.8%` scroll length) |
| **Laptop `1280×800` (SEND Laptop Mode ON)** | Visible Controls / Open Boxes | `154` controls / `11` boxes | `≤ 54` controls / `1` docked pane | `-65%` controls; zero modal clash |
| **Mobile `390×844` (Cold Pupil, Staff OFF)** | Locked Chrome Height | `222px` (`26.3%`) | `0px` reading / `48px` (`5.7%`) up | `-174px` to `-222px` reclaimed |
| **Mobile `390×844` (Cold Pupil, Staff OFF)** | Content-to-Chrome Ratio | `2.8:1` | `16.6:1` (scroll-up) / Fullscreen | Eliminates double sticky squeeze |
| **Mobile `390×844` (Cold Pupil, Staff OFF)** | Stage 1 Prose Start (`y`) | `760px` (`90.0%`) | `395px` (`46.8%`) | `365px` higher; prose visible on load |
| **Mobile `390×844` (Cold Pupil, Staff OFF)** | Total Page Height / Controls | `7,469px` / `91` controls | `~5,800px` / `≤ 42` controls | `-54%` controls; `-1,669px` height |
| **Smartboard `1920×1080` (Staff Presenter Mode)** | Sticky Chrome Height | `121px` (`11.2%`) | `44px` (`4.1%`) auto-fading dock | `-77px`; `23.5:1` Content-to-Chrome |
| **Smartboard `1920×1080` (Staff Presenter Mode)** | Stage 1 Prose Start (`y`) | `~560px` (`51.9%`, est.) | `140px` (`13.0%`) | Immediate museum-grade projection |
| **Smartboard `1920×1080` (Staff Presenter Mode)** | Visible Controls | `110` controls | `≤ 18` teaching controls | `-84%` visual distraction at 6 m |

The vertical pixel budget to Stage 1 on desktop and laptop totals `330px`: `48px` non-sticky Global Top Bar (which scrolls off screen) + `56px` Sticky Unified Lesson Bar + `148px` Compact Split Hero Banner (incorporating the inline Desk-Locator badge) + `40px` Launchpad Strip + `38px` Stage 1 heading and top padding. On mobile (`390×844`), the initial stack totals `395px`: `48px` auto-hiding top bar + `44px` Stage Jump Pill + `215px` Compact Mobile Hero + `44px` scrollable Launchpad strip + `44px` Stage 1 header. Note that the Smartboard current Stage 1 figure (`~560px`) is modeled from removing the `70px` global bar in existing Full-Width View rather than a separate live Chrome trace.

---

## 2. Exact Button and Feature Relocation Map (Zero Deleted Features)

Hick's Law and Miller's Law show that displaying 6–11 equal-weight pastel buttons in one sticky bar increases visual search time and destroys action priority. Mayer's Coherence Principle (`d = 0.86` across 19 tests) and Signaling Principle (`d = 0.69` across 16 tests, as synthesized in Mayer's 2021 multimedia learning framework) confirm that extraneous visual competition undermines comprehension; when every button wears a saturated pastel fill, learners lose the signal separating core reading from optional deep dives. Applying progressive disclosure removes seven duplicate entry points while keeping 100% of audited pedagogical tools within 1–2 clicks.

### Eliminated Duplicates (7 Consolidated Entry Points)

1. **`Games Hub` (Sticky Header duplicate):** Removed from the sticky lesson header; canonical home is `All 7 Games` inside the Check & Consolidate Station (1 click away via the Stage Rail `Check` anchor) plus Global Navigation.
2. **`Plenary Projector` (Sticky Header duplicate):** Removed as a standalone pastel button in the sticky header; canonical home is the Check & Consolidate Station (and surfaced inside the Staff `Present ▾` menu when Staff Mode is active).
3. **`Check Paper Work` / `Snap Handwritten Answer` (Sticky Header duplicate):** Removed from the sticky header; canonical home is the Workbook & Exam Practice Station header (`Snap Handwritten Answer`), directly beside the printed workbook tasks.
4. **`90s Viva Plan` / `90s Viva Essay Prep` (Consolidate Station duplicate):** Removed from the bottom Consolidate Station; canonical home is the Workbook & Exam Practice Station header, aligned with extended exam planning.
5. **KS2 Triple PDF Launchers (`Lesson PDF`, `Enquiry Worksheet`, `Pupil Workbook (PDF)`):** Collapsed from three adjacent pastel header buttons into a single `Resources ▾ → Print & PDFs` group (and linked from the inline Desk-Locator chip) listing all three downloads clearly.
6. **Duplicate Source Audio Tour Triggers (Image badge + button beneath):** Removed the overlaid `Guided Audio Tour` badge covering primary source artwork; retained one canonical `Watch Guided Source Tour (Audio & Pan)` tertiary button beneath the provenance caption.
7. **Duplicate `Listen` Triggers (Hero Banner + Launchpad Strip):** Removed the trailing `Listen` pill from the Launchpad Strip; consolidated full-lesson audio into the single Hero Audio Control (`Listen to Lesson`), with `Art Spotlight` anchored directly to the hero painting caption.

### Complete Element-by-Element Relocation Map

| Current Location & Feature | New Canonical Location | Visibility & Trigger Rule | Button Tier / Styling | Duplicate Status |
| :--- | :--- | :--- | :--- | :--- |
| Global Bar: `Unit Overview` | Non-sticky Global Top Bar (`48px`) + compact `← Unit` link in Sticky Lesson Bar | Always accessible; global bar scrolls off on downward scroll | Tertiary ghost link | Kept (upgraded) |
| Global Bar: `Aa Display & Access` | Sticky Lesson Bar (right utility cluster) | Fixed relative position across all lessons (WCAG 3.2.6 Consistent Help) | Tertiary icon + label (`Aa`) | Kept |
| Global Bar: `Log In / Rankings` | Non-sticky Global Top Bar (`48px`) | Hidden in Smartboard Mode; Rankings strictly omitted on KS2 (ICO Code) | Tertiary ghost | Kept |
| Global Bar: `Join Code` & `Class Link` | Non-sticky Global Top Bar (`48px`); `Class Link` also in `Resources ▾` (Share) | Hidden in Smartboard Presenter Mode | Tertiary ghost | Kept |
| Global Bar: `Typing ON` (Laptop Mode) | Sticky Lesson Bar (right utility cluster) | Always 1-click accessible; displays `Typing: ON (x/7)` counter & Export trigger | Secondary outlined pill (active teal) | Absorbs floating Export Work pill |
| Sticky Header: `Teacher Guidance` (Staff) | Sticky Lesson Bar → `Staff ▾` (`Teacher Guidance` at top, shortcut `G`) | Staff Mode only; opens slide-over crib sheet, 50-min plan, misconceptions, answer key | Secondary inside Staff menu | Relocated |
| Sticky Header: `Lesson PDF (Xp)` + KS2 `Enquiry Worksheet` + `Pupil Workbook (PDF)` | Sticky Lesson Bar → `Resources ▾` (`Print & PDFs` group) + Desk-Locator popover | Single grouped menu listing Lesson PDF, Enquiry Worksheet (KS2), Pupil Workbook PDF | Tertiary menu group | Consolidated (`3 → 1`) |
| Sticky Header: `Workbook (p. X)` | Sticky Lesson Bar Stage Rail (`Tasks` anchor with `p. X` label/tooltip) + Hero Desk-Locator | 1-click smooth scroll to `.wb-unified-station` | Stage Rail anchor | Relocated |
| Sticky Header: `Literary Companion` (KS2/KS3) | Sticky Lesson Bar → `Resources ▾` + Further Reading Shelf footer | Keeps home read-aloud companion discoverable without toolbar clutter | Tertiary menu item | Relocated |
| Sticky Header: `Empire / Frontier / Street Atlas` | Sticky Lesson Bar → `Resources ▾` (`Interactive Atlas`) + Launchpad `Visuals ▾` | Surfaced only on units containing a `d3-geo` historical atlas | Tertiary menu / contextual link | Relocated |
| Sticky Header: `Live Thinking Lab` / `1066 War Room` | Sticky Lesson Bar (single contextual accent pill ONLY on the 2–3 peak debate lessons per unit) | High-value live collaboration trigger; hidden on non-debate lessons | Secondary outlined accent | Kept (contextual) |
| Sticky Header: `Games Hub` | Check & Consolidate Station (`All 7 Games`) + Global Nav | Removed from Sticky Lesson Header | Secondary inside Check station | Duplicate eliminated |
| Sticky Header: `Plenary Projector` (Staff) | Check & Consolidate Station (canonical) + `Present ▾` menu (Staff only) | Removed standalone pastel sticky button | Primary inside Check station (Staff) | Duplicate eliminated |
| Sticky Header: `Copy clean link to this lesson` | Sticky Lesson Bar → `Resources ▾` (`Copy Lesson Link`) | Always 2 clicks; removes rainbow toolbar noise | Tertiary menu item | Relocated |
| Sticky Header: `Full-Width View` | Sticky Lesson Bar right cluster → `Present` (Staff) / `Focus View` (Pupil) | 1-click entry to calm 6-metre Smartboard Presenter Mode | Primary filled (Staff) / Tertiary icon (Pupil) | Upgraded |
| Sticky Header: `Check Paper Work` | Workbook & Exam Practice Station header (`Snap Handwritten Answer`) | Removed from Sticky Lesson Header | Secondary outlined | Duplicate eliminated |
| Hero Banner: Code, title, dates, overview, artwork | Compact Split Hero Banner (`148px` desktop / `215px` mobile) | Exam-board code suppressed on KS2/KS3; concise 2-line overview | Content block | Compacted (`-79px`) |
| Hero Banner: `Masterpiece Story` / `Art Spotlight` | Compact caption pill pinned to bottom-left of Hero artwork frame | Rendered only when Hero plate is a painting | Tertiary dark-glass caption pill | Kept (refined) |
| Hero Banner: `Listen` | Compact Hero Audio Control (`Listen to Lesson`) | Single canonical full-lesson studio audio trigger | Primary filled (Hero) | Consolidated (`2 → 1`) |
| Reading Progress Bar (`4px`) | Flush `3px` bottom border of the `56px` Sticky Lesson Bar | Zero extra vertical height; tracks scroll progress continuously | Hairline accent bar | Integrated (`-4px`) |
| Desk-Locator Strip (`40px`) | Inline metadata row inside Hero (`Desk Copies: Textbook pp. 4–5 [Flipbook] · Workbook p. 6`) | Desktop/Smartboard visible; saves a full `40px` horizontal band | Quiet inline metadata chip | Integrated (`-40px`) |
| Launchpad: `Do Now / Quick Recall` | Compact `40px` Lesson Launchpad Strip (first pill) | Always visible above Stage 1 for instant lesson start | Secondary outlined | Kept |
| Launchpad: `Vocab` | Compact `40px` Lesson Launchpad Strip (second pill) | Opens pre-training vocabulary drawer (Mayer Pretraining `d = 0.78`) | Secondary outlined | Kept |
| Launchpad: `Quick Story`, `Mind Map`, `Timeline`, `Video` | Compact `40px` Lesson Launchpad Strip (`Quick Story` + `Visuals ▾` grouping Mind Map, Timeline, Video) | Caps Launchpad to `≤ 4` pills on one non-wrapping row | Tertiary ghost pills | Grouped |
| Launchpad: `Calm Read` (KS2 only) | Sticky Lesson Bar (KS2 right cluster, adjacent to `Aa`) | Persistent 1-click single-stage focus toggle across the entire KS2 lesson | Secondary soft pill (KS2) | Promoted for KS2 |
| Launchpad: `Listen` | Consolidated into Hero Audio Control | Removed duplicate pill from Launchpad | N/A | Duplicate eliminated |
| Main Card: Chronology Spine / Enquiry Roadmap | Collapsible 1-line Enquiry Roadmap strip at top of `.phase-card` (compact row on desktop, collapsed `<details>` on mobile) | Preserves 5-column orientation without pushing Stage 1 below the fold | Quiet structural strip | Refined |
| Stage 1–5: Audio + 2 `<p>` paragraphs + inline Dossiers + inline Vocab + Stage Check Question | Core Stage Card (`Stage 1–Stage 5`, strict 1-to-1 printed Workbook parity) | Always visible; `max-width: 65ch` prose; click-only popovers on KS2 | Content + 1 quiet audio play pill | Kept (refined typography) |
| Stage 1–5: Layer 2 Dual-Coding (Photo + `Guided Audio Tour` / `Closer Look Audio` + Zoom; Stepper `◀`/`▶`/`Show All`/`Enlarge`; `slide_compare`; Hotspot Map `1..6` + `Explore`) | Adjacent flanking column inside Stage Card (`42%` visual / `58%` prose; stacks cleanly below prose when SEND Split Drawer opens) | Preserves Spatial Contiguity (`d = 0.82`); caption actions use quiet ghost links | Tertiary ghost caption controls | Kept (de-noised) |
| Stage 1–5: Layer 3 Source Drawer (`Source A–E`) + Provenance + Audio + Enquiry Q + `Reveal Model Answer` + Class Discussion + `Find Similar Across History` | Collapsed `<details>` drawer at base of each Stage (`Source A: [Title] ▾`) | Single canonical `Watch Guided Source Tour (Audio & Pan)` button below provenance; `Find Similar` styled as quiet tertiary link | Secondary `<summary>` bar; tertiary internals | Duplicate tour trigger eliminated |
| Stage 1–5: Per-Stage `Spotlight` (`Read \| Hints \| Stems \| Check` + highlight + 30s timer) | Staff Mode / Smartboard only (quiet icon top-right of Stage card); replaced by `Write` pill in Stage Check footer when SEND Laptop Mode is ON | Prevents full-screen modal from covering laptop pupil's typing box | Tertiary ghost icon button | Role-scoped |
| Stage 1–5: `Stop the Clock` & `Audit the AI Claim` (`Catch the AI`) | Slim 1-line expandable contextual callout strip inserted between Stage 2/3 or Stage 3/4 | Preserves mid-lesson hinge and critical-literacy check without disrupting narrative flow | Tertiary dashed-border callout | Visually subordinated |
| Stage 1–5 (Laptop Mode): 5 Auto-open `<textarea>` + `Dictate` + `Give Me a Starter` + `Check My Draft` | Compact `Write / Edit` pill inside existing Stage Check Question footer → opens **Non-Occluding Docked Writing Workspace** | Houses `Dictate`, 3-Tier Graduated Scaffolding (`Hints → Words → Locked Starter`), Local Self-Check + optional AI Coach | 1 Primary CTA inside Docked Drawer | Replaced 11 open boxes with 1 docked pane |
| Workbook Station: Exam/Disciplinary Strips + extra unseen mock questions + `Snap Handwritten Answer`, `Reveal Models`, `90s Viva Plan`, `Expand All`; per-Q `Sentence Starters`, `Word Bank`, `Model Answer & Mark Scheme`, `Timer (Xm)`, `Projector` + Laptop writing | Unified Workbook & Exam Practice Station (`#workbook-station`, Stage Rail `Tasks` anchor) | Header capped at 3–4 clean controls (`Snap Handwritten`, `90s Viva Plan`, `Reveal Models` [Staff], `Expand All`); per-Q scaffolds use unified 3-tier tabs; Timer includes SEND `Hide Timer` toggle; Laptop Mode adds compact `Write` pill per task header | Structured task cards | Canonical home for `Snap` & `Viva` |
| Consolidate Station: `Quick 5 Check`, `Gap Fill`, `Keyword Stack`, `Redacted!`, `All 7 Games`, `Plenary Projector` (Staff) | Check & Consolidate Station (`#consolidate-station`, Stage Rail `Check` anchor) | `Quick 5 Check` is the single Primary CTA; `Gap Fill`, `Keyword Stack`, `Redacted!`, `All 7 Games` sit in a clean `2×2` secondary grid; `Plenary Projector` Staff-only | 1 Primary + 4 Secondary cards | Canonical home for `Games` & `Plenary` |
| Footer: Further Reading Shelf, Go Deeper / Stretch Sheet, Previous/Next Lesson, Floating `Export Work (0/7)` | Bottom Lesson Footer (Further Reading & Go Deeper in a 2-column doormat shelf); Prev/Next bar; `Export Work` docked inside Sticky Bar `Typing: ON (x/7)` pill | Removes floating bottom-right overlay that obscures keyboard focus on small screens (WCAG 2.4.11) | Doormat links + Docked Export control | Floating pill docked |

---

## 3. Recommended Lesson Page Layout Architecture

### 3.1 Whole-Lesson Layout Model Comparison (A vs. B vs. C vs. D)

Selecting the right lesson layout requires balancing two competing cognitive mechanisms. Ofqual's December 2025 mode-effects synthesis shows that continuous scrolling across long expository texts can weaken spatial memory and raise working-memory load relative to fixed-page views, particularly for learners with lower working memory capacity (citing Sanchez & Wiley, 2009; Wästlund et al., 2008). Conversely, Nielsen Norman Group desktop research demonstrates that burying narrative sections behind accordions or mutually exclusive tabs increases interaction cost, disrupts reading flow, and harms tasks requiring synthesis across sections. In a dual paper-and-screen History classroom, ~90% of pupils cross-reference physical textbook spreads, front-of-class Smartboard prose (Stages 1–5), Primary Sources (A–E), and right-hand Workbook questions simultaneously.

| Model | Mechanism | Cognitive Load & Split-Attention Impact | Dual Paper/Smartboard Fit | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **(A) Continuous Scroll + Slim Sticky Stage Rail** | Single scrollable spine with anchored Table of Contents (`Start · S1 · S2 · S3 · S4 · S5 · Tasks · Check`) | Preserves uninterrupted chronological narrative flow and bottom-of-page discoverability; slim `56px` sticky rail provides a fixed spatial anchor without hiding prose | Strong for Paper-First pupils, solo home revisers, and rapid teacher cross-referencing between connected stages | Best baseline DOM, but insufficient alone for 6 m Smartboard legibility or SEND split-screen writing |
| **(B) Phased Horizontal Tabs (`Prepare → Read → Tasks → Check`)** | Isolates reading narrative and Workbook tasks in mutually exclusive tabs | Severe split-attention penalty: forces learners to hold Stage prose and Sources in working memory while toggling to Tasks—reproducing the digital PIRLS tab-switching overhead highlighted by Ofqual | Poor for GCSE/KS3 Workbook synthesis requiring side-by-side source and narrative inspection | **Reject** as primary lesson shell |
| **(C) Forced 1-Stage-at-a-Time Stepper (Brilliant / Oak style)** | Locks viewport to a single Stage with `Prev / Next` paging | Strong Mayer Segmenting (`d = 0.67`) and stable spatial frame per screen; lowers visual overwhelm for novices | Breaks live paper-class alignment: teachers cannot glance rapidly across adjacent causes/events, and independent revisers lose chronological overview | **Adopt selectively** for Smartboard Presenter Mode and KS2 Calm Read only |
| **(D) Adaptive Hybrid (Single DOM Spine)** | **Default:** Model A (Scroll + Slim Stage Rail). **Smartboard & KS2 Calm Read:** CSS/JS Stage-Focus View (Model C). **SEND Laptop Mode:** Non-Occluding Split-Pane Writing Workspace | Combines Model A's cross-referencing freedom, Model C's calm projection and KS2 focus, and side-by-side spatial contiguity for SEND typists—using one vanilla HTML/CSS/ES module codebase | Optimal across all 4 personas and all 3 Key Stages while keeping strict 1-to-1 printed Workbook parity | **Recommended Architecture** |

---

### 3.2 Four-Persona Visual Blueprints and ASCII Wireframes

All four personas operate on one semantic HTML spine, transformed via CSS custom properties (`data-stage`, `data-mode`) and state attributes.

#### Desktop Pupil (`1440×900`) — Continuous Scroll + Slim Sticky Stage Rail

```text
+------------------------------------------------------------------------------+
| GLOBAL TOP BAR (48px - NON-STICKY, scrolls away cleanly)                     |
| [The History Revision Hub]   [Unit Overview]   [Join Code] [Class] [Log In]  |
+==============================================================================+
| STICKY LESSON BAR (56px opaque, 6.2% vh; 3px progress bar flush on bottom)   |
| [<- Unit]  Start · S1 · S2 · S3 · S4 · S5 · Tasks · Check  [Aa][Typing][Res▾]|
+==============================================================================+
| COMPACT SPLIT HERO (148px)                                                   |
| Weimar Republic 1918-23 (Edexcel 1HI0)     | +---------------------------+   |
| Desk Copies: Textbook pp.4-5 · Wkbk p.6    | | Archival Painting /       |   |
| [▶ Listen to Lesson]                       | | Plate     [Art Spotlight] |   |
+--------------------------------------------+--+---------------------------+--+
| LAUNCHPAD STRIP (40px): [Do Now] [Vocab] [Quick Story] [Visuals ▾]           |
+------------------------------------------------------------------------------+
| STAGE 1 PROSE STARTS HERE -> y = 330px (36.7% down 900px viewport)           |
| Stage 1: The Armistice & Early Crisis                       [▶ Audio]        |
| [58% Prose Column - max 65ch, 17px, #FAF9F6] | [42% Layer 2 Dual-Coding]     |
| Paragraph 1 with subtle dotted vocab term    | +-------------------------+   |
| Paragraph 2 with click-only dossier link     | | Archival Photo / Stepper|   |
| Stage 1 Check Q: Why did Weimar face...      | +-------------------------+   |
|                                              | Zoom · Closer Look Audio      |
| [▸ Source A: Newspaper Cartoon, 1919 (collapsed)]                            |
+------------------------------------------------------------------------------+
```

#### Teacher Smartboard (`1920×1080`, `data-mode="present"`) — Stage-Focused 6-Metre Projection

```text
+==============================================================================+
| AUTO-FADING PRESENTER DOCK (44px, 4.1% vh - 0px global nav / pupil chrome)   |
| [Do Now] [S1] [S2] [S3] [S4] [S5] [Tasks] [Plenary] | [Spotlight][Timer][A+][X]|
+==============================================================================+
| [Phase Badge: READ]                                                          |
| STAGE 1 PROSE STARTS HERE -> y = 140px (13.0% down 1080px panel)             |
|                                                                              |
| STAGE 1: THE ARMISTICE & EARLY CRISIS (48px+ Heading, >=7:1 Contrast)        |
|                                                                              |
| Large 36-42px projected body text (readable at      | +-------------------+  |
| 6.0 metres across 75"-86" panels; scales to         | | Large Archival    |  |
| 48-56px with [A+] or inside Classroom Spotlight).   | | Visual / Map      |  |
|                                                     | +-------------------+  |
| [Reveal Stage Check Q]   [▶ Play Historian Audio]   | [Open Source A Full]   |
|                                                                              |
| [< Prev Stage]              Stage 1 of 5                    [Next Stage >]   |
+==============================================================================+
```

#### SEND Laptop Mode (`1280×800`, `Typing: ON`) — Non-Occluding Split-Pane Workspace

```text
+==============================================================================+
| STICKY LESSON BAR (56px, 7.0% vh)                                            |
| [<- Unit]  Start·S1·S2·S3·S4·S5·Tasks·Check  [Aa] [Typing: ON 2/7 · Export]  |
+==============================================================================+
| LEFT READING PANE (58% ~740px, scrolls) | RIGHT DOCKED WORKSPACE (42% ~530px)|
|                                         | [Stage 1 Response]      [Collapse] |
| Stage 1: Armistice & Crisis [▶ Audio]   | Q: Why did Weimar face early...    |
|                                         |------------------------------------|
| Narrative Prose (60-65ch comfortable    | Need a step up? (3-Tier Static)    |
| line length; Layer 2 visual stacks      | [1. Hints] [2. Words] [3. Starter] |
| neatly beneath prose while pane is open)| > Locked Starter Chip:             |
|                                         |   [Weimar struggled because]       |
| Stage 1 Check Q: Why did Weimar face... | +-------------------------------+  |
| [Active: Editing in right pane ->]      | | (Pupil types own words here)  |  |
|                                         | |                               |  |
| [▸ Source A: Cartoon, 1919]             | +-------------------------------+  |
|                                         | [🎙 Dictate]   Your own words: 0  |
| Stage 2: Treaty of Versailles           | (i) Starter ready - add your own   |
| Check Q ... [Write Stage 2 ->]          |     reason after "because".        |
|                                         | [Local Self-Check] [Save & Next]   |
+-----------------------------------------+------------------------------------+
```

#### Mobile Solo Reviser (`390×844`, Cold Pupil Mode) — Hide-on-Scroll-Down Reading Flow

```text
+--------------------------------------+
| TOP BAR (48px - HIDES on scroll down | <- 0px locked chrome while reading!
| slides back in 300ms on scroll up)   |    48px (5.7%) on upward scroll.
| [<- Unit]  Lesson Title   [Aa] [☰]   |
+--------------------------------------+
| STAGE JUMP PILL (44px, non-sticky)   |
| [Jump: Start · S1 · S2 · S3 · Tasks] |
+--------------------------------------+
| COMPACT MOBILE HERO (215px)          |
| +----------------------------------+ |
| | 16:9 Cropped Plate [Art Tour]    | |
| +----------------------------------+ |
| Weimar Republic 1918-23              |
| [▶ Listen to Lesson]                 |
+--------------------------------------+
| LAUNCHPAD (44px horizontal scroll)   |
| [Do Now] [Vocab] [Quick Story] [Vis] |
+--------------------------------------+
| STAGE 1 STARTS -> y = 395px (46.8%)  |
| Stage 1: Early Crisis     [▶ Audio]  |
| Clean 17-18px single-column prose    |
| readable without pinch-zooming...    |
| [▸ Source A: Cartoon, 1919]          |
+--------------------------------------+
(NO fixed 58px bottom 5-tab bar on
 lesson routes — prevents 26.3% trap)
```

---

### 3.3 Per-Stage Visual Density, Typography, and Button Budgeting

Inside each narrative stage (`Stage 1–Stage 5`), the live page currently mixes core reading controls, staff projection buttons, and optional enrichments at equal visual weight, contributing to 110 visible controls (154 in Laptop Mode). Separating must-do reading from optional deep dives requires enforcing a strict **Per-Stage Control Budget** and pairing it with dyslexia-accessible prose typography validated by the British Dyslexia Association (BDA 2023) and Dyslexia Scotland.

| Stage Element Category | Strict Density Budget | Visual Styling Tier & Placement | Rationale |
| :--- | :--- | :--- | :--- |
| **Core Stage Controls** *(Visible on collapsed Stage Card)* | **Max 3 controls per Stage** (Default Pupil View) | **1 Primary/Tonal:** Play Stage Audio pill beside Stage heading.<br>**1 Secondary Outlined:** Collapsed `<details>` Source bar (`Source A ▾`).<br>**1 Role-Scoped Tertiary:** `Spotlight` (Staff Mode only) OR `Write` pill in Check Question footer (SEND Laptop Mode only); hidden in Paper-First pupil view | Eliminates visual competition inside the reading flow (Mayer Coherence `d = 0.86`; Signaling `d = 0.69`) |
| **Optional Deep Dives** *(Guided Source Tour, Find Similar Across History, Explore Interactive Map, Stepper Show All / Enlarge, Stop the Clock, Catch the AI, Art Spotlight)* | `0` pastel fills; strictly subordinated inside parent drawer or plate caption | **Tertiary Ghost Styling:** muted `#575B5F` text, hairline border or icon+text link; `Stop the Clock` & `Catch the AI` render as slim 1-line dashed-border expandable banners between stages | Signals clear hierarchy between essential syllabus prose and optional stretch/enrichment |
| **Inline Paragraph Annotations** *(Key Individual dossiers & vocab popovers)* | Subtle inline signifiers only; zero coloured pill boxes inside prose | `1.5px` dotted underline (`text-decoration-style: dotted`) with click-only popover on KS2 (WCAG 1.4.13) | Coloured inline pills break saccadic rhythm and increase visual crowding for dyslexic readers |
| **Narrative Prose Typography** *(Default Reading Canvas)* | `60–65ch` max line width; `16–18px` desktop (`17–18px` mobile); `1.55–1.6` line height | Clean sans-serif (`Arial / Verdana / Open Sans / system sans`), left-aligned (never justified), dark charcoal `#1F2328` on warm low-glare `#FAF9F6`, avoiding italics and ALL CAPS in continuous text | Empirical reviews summarized by Dyslexia Scotland & EDA confirm line length (`50–70ch`), spacing, and low-glare contrast improve readability far more reliably than specialized "dyslexia fonts" |

Keeping `Aa Display & Access` permanently docked in the right cluster of the `56px` Sticky Bar allows pupils with visual stress or dyslexia to layer larger text (`18–24px`), increased character tracking (`+0.03em` to `+0.05em`), reading rulers, and pastel background overlays on demand—mirroring Sparx Reader's evidence-backed accessibility controls.

---

### 3.4 Key Stage Differentiation (KS2 vs. KS3 vs. GCSE) and Smartboard 6-Metre Optics

Differentiating **KS2** (ages 7–11), **KS3** (11–14), and **GCSE** (14–16) requires zero codebase splitting: a root `data-stage="ks2|ks3|gcse"` attribute combined with unit JSON metadata adapts ergonomics, language, and statutory safeguards cleanly across all 49 units.

- **KS2 (`data-stage="ks2"`):** Body prose defaults to `18px` (`line-height: 1.65`), all interactive buttons enforce WCAG 2.2 AAA `44×44px` minimum hit areas, all vocabulary and dossier popovers operate strictly on click/Escape (zero hover flicker), `Calm Read` moves into the Sticky Lesson Bar as a 1-click Single-Stage Focus toggle, and exam-board codes, competitive rankings, and loss-framed streak nudges are structurally absent—conforming to UK ICO Children's Code Standards 1 (Best Interests), 8 (Data Minimisation), 12 (Profiling Off), and 13 (No Detrimental Nudges).
- **KS3 (`data-stage="ks3"`):** Bridges smoothly into continuous scrolling (`17px` prose) with disciplinary enquiry headings and `Literary Companion` tucked cleanly in `Resources ▾` and the Footer Shelf.
- **GCSE (`data-stage="gcse"`):** Displays neutral exam-board tags (`Edexcel 1HI0`, `AQA 8145`, `OCR J198`) in the Hero and Workbook headers only, and pairs every timed exam strip with a Sparx-inspired `Hide Timer` toggle because visible countdown clocks elevate anxiety for dyslexic learners.

When a teacher activates **Smartboard Presenter Mode** (`data-mode="present"`), the UI must solve a physical optics constraint: pupils in the back row of a standard UK classroom sit **6.0 metres** from the display. Under Extron's AV legibility formula (`Arc Minutes = 60 × arctan(Cap Height / Viewing Distance)`, targeting `15` arc minutes minimum legible and `20` arc minutes comfortable viewing), a `6.0 m` distance requires physical character cap heights of **`26.2 mm` (minimum) to `34.9 mm` (comfortable)**. On a `1920×1080` 16:9 classroom interactive flat panel (assuming typical cap height `~0.72 × CSS font-size`), that equates to:
- `37–49px` (`28–37pt`) on an `86"` board (`107 cm` tall),
- `42–56px` (`32–42pt`) on a mainstream `75"` board (`93 cm` tall), and
- `49–65px` (`36–49pt`) on a `65"` board (`81 cm` tall)—consistent with Dyslexia Scotland's `32pt` (`~43px`) slide minimum.

Because `16–18px` web prose is optically illegible from the back of a classroom, toggling `Present` must automatically strip all pupil chrome (Global Nav, Log In, Export, Further Reading, multi-coloured toolbars), switch `.phase-card` into Stage-Focused Presentation Cards starting at `y = 140px` (1 Stage per viewport with `←` / `→` keyboard navigation), scale default projected prose to `36–42px` (`32px` hard floor on dense dual-pane frames, with 1-click `A+` zoom up to `56px` for `65"` boards and `44–52px` inside Classroom Spotlight), raise text contrast to `≥ 7:1` (digital signage standard), and display an Oak-style corner phase indicator (`Read`, `Source`, `Discuss`, `Task`) alongside 1-click answer reveal inspired by Carousel's Whiteboard View.

---

## 4. Evidence-Based SEND Laptop Mode Anti-Blank-Copy Scaffolding Specification

The current SEND Laptop Mode triggers two documented classroom failures: auto-expanding all 11 `<textarea>` boxes inflates page height by `+1,349px` and injects `+44` buttons—worsening scrolling cognitive load for pupils with lower working memory—while Classroom Spotlight covers the typing area and pasted `___` sentence stems allow pupils to leave blanks empty, feel finished, and bypass historical reasoning.

### 4.1 Workspace Pattern: Non-Occluding Docked Split-Pane

For the ~90% paper-first class (Laptop Mode OFF), zero typing UI renders. When a SEND pupil toggles `Typing: ON` (stored in `localStorage`), the page never auto-expands 11 text areas. Instead, a compact `Write / Edit` pill (displaying a subtle completion dot and word count once started) docks directly inside the existing Stage Check Question footer on Stages 1–5 and inside the existing task header bar on the 6 Workbook strips—adding only `~50px` of total page height instead of `+1,349px` and keeping total SEND page length around `4,250px`.

Clicking `Write` on any stage or workbook task opens the **Docked Writing Workspace**:
- On laptops and desktops (`≥ 1024px`, covering `1280×800` school Chromebooks), a sticky right-hand split pane (`42%` width, `~530px`) docks beside the scrollable left-hand lesson spine (`58%` width, `~740px`), where Layer 2 visuals stack neatly beneath their paragraphs so prose stays comfortably within `60–65ch`.
- On screens narrower than `1024px`, the workspace opens as a resizable `52vh` bottom sheet leaving the active reading passage visible in the upper `48vh`.
- Whenever `Typing: ON` is active, per-stage Spotlight modal triggers are hidden and all zero-spoiler hints and starters from `stage_answers/<unit>.json` are served inside the Docked Writing Workspace.

This operationalizes Sparx Reader's *"Always Show Text Alongside Questions"* accommodation, Chandler and Sweller's integrated-format split-attention findings, and a classroom EdTech UX case study (NewLit) in which teachers described side-by-side book-and-worksheet access as a pedagogical necessity and usability testing reported 100% student comprehension of a split-screen layout without instruction.

### 4.2 Defeating Copy-Paste-Blank Passivity: Pattern Comparison

The Education Endowment Foundation's Five-a-Day SEND framework defines scaffolding as temporary, calibrated support designed to reduce stigma, promote independence, and fade over time. Similarly, Hochman and Wexler's *The Writing Revolution* (`because, but, so` and sentence expansion) builds historical understanding only when pupils actively generate the causal, contrasting, or consequential clause. Classroom literacy literature warns that static fill-in-the-blank frames become mechanical crutches that let learners offload thinking.

| Scaffolding Delivery Pattern | Interaction Mechanism | Strengths for SEND Writers | Failure Modes / Trade-Offs | Architectural Role |
| :--- | :--- | :--- | :--- | :--- |
| **1. Read-Only Visual Reference Pin (Non-copyable)** | Displays prompt/hint above the box with `user-select: none` | Completely prevents blind copy-paste | Imposes high transcription and working-memory cost on dyspraxic or severe dyslexic typists copying long analytical stems | Use for **Tier 1 (Hints) ONLY** (2–3 word retrieval cues never need copying) |
| **2. Tap-to-Insert Open Prefix (Zero `___` blanks)** | Inserts a clean open clause ending in a space (e.g., `"Weimar struggled because "`) with cursor placed at the thinking hinge | Removes blank-page paralysis and eliminates `___` blanks | Blends starter text into the editable string unless stripped during word-count calculation; pupils can still tap multiple starters to fill visual space | Use as **Secondary Option** for multi-sentence extended GCSE paragraphs |
| **3. Structured Split Sentence Slot (Locked Prefix Chip + Required Pupil Field)** | Renders the chosen starter as a locked, tinted prefix badge attached directly ahead of an empty pupil input box (supporting parallel `Because / But / So` slots); joins seamlessly on export | Makes false completion visually impossible: empty field stays visibly blank; starter words are never counted as pupil words; zero `___` placeholders ever enter the box | Requires sanitizing legacy gap-filled stems in `stage_answers/<unit>.json` at the first `___` hinge | **RECOMMENDED PRIMARY PATTERN for Tier 3 (Sentence Starters)** |

### 4.3 Exact 3-Tier Graduated Scaffolding Flow (100% Static / Zero-API)

Modeled on Crick Software's established SEND Clicker progression (Word Banks, Connect Sets, and Sentence Sets ordered here from lightest to strongest support) and EEF gradual fading, the Docked Writing Workspace always opens in **State 0 (Clean Independent Writing)** and automatically resets to State 0 whenever the pupil advances to the next Stage, embedding natural scaffold fading without teacher micromanagement. Above the writing box sits a quiet segmented *"Need a step up?"* helper strip populated statically from `stage_answers/<unit>.json`:

- **State 0 — Independent Start (Default):** Displays the Stage Check Question, clean empty `<textarea>`, `Dictate` (Web Speech API), and collapsed tier buttons (`1. Hints · 2. Key Words · 3. Starter`).
- **Tier 1 — Zero-Spoiler Retrieval Hints (Lightest Support):** Reveals 2–3 non-copyable cue chips (e.g., *Stab-in-the-back myth*, *Proportional representation*, *Spartacist Uprising*) that trigger memory retrieval without supplying syntax or answers.
- **Tier 2 — Spoken Key Vocabulary Bank (Literacy & Spelling Support):** Reveals 4–6 lesson-specific Tier 3 terms (mirroring Clicker Word Banks). Each chip pairs a tiny speaker button (`speechSynthesis` auditory preview before insertion) with single-tap insertion of that single term at the pupil's cursor—removing spelling anxiety while preserving active sentence construction.
- **Tier 3 — Locked-Prefix Open Analytical Starter (Structural Support):** Lets the pupil pick one open-ended stem (or a `Because / But / So` triad). Selecting a starter locks it as a tinted non-editable prefix chip directly attached to an empty pupil input field and focuses the cursor inside the empty field. A client-side sanitizer strips any legacy `___` or `...` templates from `stage_answers/<unit>.json` at render time so gap placeholders can never be injected.

### 4.4 Zero-API Client-Side Guardrails and Graceful AI Degradation

All drafting guardrails run instantaneously in local browser JavaScript (`localStorage` + `stage_answers/<unit>.json`) with zero API cost or network dependency, using calm, neuro-affirming coaching cues rather than punitive red crosses or error modals.

| Guardrail Rule | Client-Side Detection Logic (`0` API Calls) | Non-Punitive Coaching Pill / Export Behaviour |
| :--- | :--- | :--- |
| **1. Original-Word-Only Counter** | Persist `{ lockedPrefix, pupilText, insertedKeywords, tierUsed }` separately; strip any exact match of known `stage_answers/<unit>.json` stems from `pupilText` before counting tokens | Choosing a 9-word starter with empty input shows `Your own words: 0` and amber coaching pill: *"Starter ready — finish the thought in your own words after 'because'."* |
| **2. Placeholder & Dangling Clause Check** | Regex `/_{2,}\|\.{3,}\|\[[^\]]*\]/` catches typed/pasted `___`, `...`, or `[insert]`; trailing-token check flags endings like `because`, `but`, `so`, `such as`, `which meant` | Soft amber cue: *"Looks like a gap or unfinished ending is still in your sentence — add the historical detail to complete it."* |
| **3. Prompt-Echo Guard** | Token overlap ratio between `pupilText` and the Stage Check Question (`≥ 85%` shared non-stopword tokens) | Soft coaching cue: *"You've repeated the question — try adding a fact, date, or reason from Stage 1."* |
| **4. Substantive Readiness State** | `1–5` original words (KS3/GCSE) or `1–3` (KS2) = `Early Draft`; `≥ 8` original words + `≥ 1` lesson keyword or causal connective = `Ready` | `Early Draft`: *"Good start! Add one specific historical fact or date."* `Ready` (calm green): *"Strong draft — ready to export."* |
| **5. Honest Non-Blocking Export** | Triggered from Sticky Bar `Typing: ON (x/7)` → Export Drawer lists every task as `Ready`, `Needs your own words`, or `Not started` | Never hard-blocks export at the lesson bell; exports locked prefix + pupil text as one clean sentence for completed items, and marks starter-only entries explicitly as `[Starter chosen — explanation not yet added]` |

To protect budgets and guarantee offline resilience, replace the single API-backed `Check My Draft` button with an instant **Local Self-Check** (highlights matched Tier 3 vocabulary from `stage_answers/<unit>.json`, reports original word count, and toggles 2–3 bulleted self-check success criteria). When the optional AI feedback endpoint is configured and reachable, surface a quiet secondary `Ask AI Coach` button inside the Local Self-Check drawer; when offline or budget-capped, hide it silently with zero error states.

---

## 5. Cross-Platform Benchmark Analysis

No single existing UK or US learning platform solves the dual paper-workbook and SEND-laptop History classroom end-to-end, but nine leading platforms provide concrete interaction patterns to adopt and anti-patterns to avoid.

| Platform | Primary Strengths & Relevant Mechanics | Concrete Patterns to Adopt | Anti-Patterns to Avoid |
| :--- | :--- | :--- | :--- |
| **Oak National Academy** | Left-side section jump rail (Slides, Details, Video, Worksheet, Quizzes); consistent 50-min Learning Cycles (Explanation → Check → Practice → Feedback) with corner phase badges; 1-click *Download all* & *Share* | Adopt the Stage Jump Rail, explicit Smartboard phase badges, and unified `Resources ▾` PDF grouping instead of scattered download buttons | Avoid splitting slides, worksheets, and quizzes into disconnected files that break 1-to-1 textbook-spread parity |
| **Carousel Learning (Whiteboard View)** | Dedicated front-of-class projection mode stripping admin chrome; clean question display; toggleable answers/options; fast live checks | Adopt a 1-click Smartboard Presenter Mode that strips all pupil/account UI and gives teachers crisp answer-reveal toggles for 6-metre legibility | Avoid ephemeral projection states that discard teacher position on exit (*"Once it is gone it is gone!"*)—exiting Presenter Mode must land smoothly on the active Stage |
| **Sparx Reader** | Comprehensive UK SEND reading adjustments: adjustable font sizes (`16.2–36px`), line/letter spacing, colour overlays, reading rulers, *"Always Show Text Alongside Questions"*, Disable Task Timer, and leaderboard opt-out | Adopt *Always Show Text Alongside Questions* via our SEND Docked Split-Pane, add `Hide Timer` on GCSE Workbook strips, and suppress rankings on KS2 | Avoid mandatory comprehension gating every 30–70 words on whole-class lessons, which disrupts teacher-led pacing for confident paper-first pupils |
| **CommonLit (360 / Guided Reading)** | Side-by-side text and during-reading checks; built-in Text-to-Speech with speed control; explicit distinction between low-stakes Guiding Checks, oral Discussion prompts, and assessed tasks | Adopt clear visual differentiation between Stage Check Questions (formative), Class Discussion (oral), and Workbook Practice (assessed), plus learner-paced audio read-aloud | Avoid locking upcoming narrative sections behind sequential quiz gates during whole-class teaching |
| **Crick Clicker & Read&Write (Everway/Texthelp)** | Established UK SEND literacy scaffolds: tiered Word Banks, Connect Sets, and Sentence Sets; point-and-click insertion; auditory speak-before-insert preview; literacy toolbar | Adopt tiered static writing scaffolds (Hints → Spoken Key Word Bank → Locked-Prefix Starter) docked beside the typing box so dyslexic learners hear words before inserting them | Avoid dense floating multi-icon assistive toolbars that obscure reading passages; keep tiers strictly progressive |
| **Newsela** | Clean editorial article canvas (`60–65ch` column), restrained top header, and right-hand docked activity/quiz panel alongside authentic nonfiction texts | Adopt editorial reading typography and the clean division between main reading canvas and right-hand docked workspace | Avoid gating core classroom reading behind heavy LMS logins—preserve frictionless zero-login classroom entry |
| **BBC Bitesize (GCSE History)** | Calm, familiar UK revision structure (Revise → Video → Test), generous whitespace, chunked subheadings, low toolbar clutter | Adopt restrained neutral colour discipline (reserving accent colour for primary actions and semantic signaling rather than rainbow toolbars) and concise end-of-lesson Quick 5 Check consolidation | Avoid splitting short narrative stages across separate paginated web pages that force page reloads and hinder chronological comparison |
| **Khan Academy** | Clean distraction-free lesson shell, persistent sidebar/unit navigation, clear *Skip to lesson content* keyboard landmark, and structured learn-then-practice sequence | Adopt keyboard skip-to-content landmarks, clean single-column prose restraint, and predictable unit-to-lesson breadcrumbs | Avoid permanently locking a wide left navigation rail on `1280×800` laptops where horizontal space is needed for Dual-Coding plates and the SEND Split-Pane |
| **Seneca Learning & Brilliant.org** | Tight micro-chunking (Mayer Segmenting), non-punitive productive-struggle hints where retries are not penalized as grades (Brilliant), and short mobile-friendly recall loops (Seneca) | Adopt non-punitive productive-struggle hint coaching (Brilliant) and bite-sized retrieval checkpoints (Seneca) for mobile home revision | Reject Duolingo/Seneca loss-framed daily streak nudges on KS2 (ICO Code risk) and Brilliant's online-only single-card gating, which breaks dual paper-textbook synchronization |

---

## 6. Phased, Low-Risk Rollout Plan (Waves 1–3)

Because *The History Revision Hub* runs on vanilla HTML, CSS, and ES modules on Cloudflare Pages across 49 live units, shipping the redesign in three decoupled waves delivers immediate classroom relief with minimal regression risk.

### Wave 1: Chrome Slimming, Duplicate Removal, and Visual Hierarchy (Weeks 1–2 — Highest Immediate Impact, Lowest Risk)

Pure CSS and lesson-shell template refactor; zero changes to `stage_answers/<unit>.json` schemas or `localStorage` state.

- Un-stick the Global Top Bar (`48px`) on lesson routes and replace the two-row `121px` Sticky Lesson Header with a single opaque `56px` Unified Lesson Bar (`← Unit`, compact Stage Rail `Start · S1–S5 · Tasks · Check`, `Aa`, `Typing`, `Present` [Staff], and `Resources ▾` / `Staff ▾`).
- Eliminate all **7 duplicate triggers** (`Games Hub`, `Plenary Projector`, `Check Paper Work`, duplicate `90s Viva`, KS2 triple PDF launchers, overlaid Source Tour badge, duplicate Launchpad `Listen`).
- Compact the Above-the-Fold Stack: Embed the Desk-Locator inline inside a `148px` Hero Banner, fold the `4px` reading progress bar into the sticky bar's `3px` bottom border, and group Launchpad pills into one `40px` row (`≤ 4` pills).
- Ship Mobile Hide-on-Scroll-Down (`48px`) using a lightweight scroll-direction observer (`> 12px` threshold, `300 ms` slide transition) and remove the fixed `58px` bottom 5-tab bar on lesson pages.
- Apply Button Hierarchy, BDA Typography, and WCAG Scroll Clearance: Enforce `max-width: 65ch`, `line-height: 1.55–1.6`, warm `#FAF9F6` surface, dotted-underline inline annotations, tertiary ghost styling for deep dives, and `scroll-padding-top: 76px` site-wide.

### Wave 2: SEND Laptop Mode Docked Workspace & Anti-Blank-Copy Engine (Weeks 3–4 — Highest Pedagogical Impact)

Scoped strictly to the Laptop Mode ES module; leaves the 90% paper-first class completely untouched.

- Replace the **11 Auto-Expanded `<textarea>` Boxes** with compact `Write / Edit` pills docked inside existing Stage Check Question footers and Workbook task headers, launching the Docked Writing Workspace (`42%` right split-pane on `≥ 1024px`, `52vh` bottom sheet on `< 1024px`).
- Role-Scope Classroom Spotlight: Suppress Spotlight triggers whenever `Typing: ON` is active so laptop pupils never trigger a full-screen modal over their writing workspace.
- Deploy the **3-Tier Graduated Scaffolding Engine** (`1. Hints` non-copyable → `2. Key Words` with `speechSynthesis` audio preview + cursor insert → `3. Locked-Prefix Open Starter`), including a runtime sanitizer that trims legacy `___` / `...` gap syntax from existing `stage_answers/<unit>.json` stems automatically across all 49 units.
- Launch Zero-API Guardrails & Docked Export: Ship original-word-only counting, placeholder/dangling-clause regex checks, Local Self-Check (demoting paid AI feedback to an optional secondary button that degrades silently offline), and dock `Export Work` into the sticky bar's `Typing: ON (x/7)` pill.

### Wave 3: Smartboard 6-Metre Presenter Mode & KS2 Ergonomic Polish (Weeks 5–6 — Classroom Excellence)

Additive presentation styles (`data-mode="present"`) and Key Stage polish (`data-stage="ks2"`).

- Build Stage-Focused Smartboard Presenter Mode: Auto-fading `44px` Presenter Dock, `36–42px` default projected body text (`A+` zoom to `56px` for `65"` panels; `44–52px` in Spotlight), `≥ 7:1` projection contrast, keyboard `←` / `→` stage stepping, Oak-style corner phase badges, and 1-click answer reveals.
- Upgrade KS2 `Calm Read` & GCSE SEND Timers: Promote `Calm Read` to a sticky single-stage focus toggle across all 12 KS2 units, enforce `44×44px` touch targets and click-only popovers, and add the Sparx-style `Hide Timer` preference inside GCSE Workbook strips.
- Progressively Author `Because / But / So` Triads inside `stage_answers/<unit>.json` across priority GCSE and KS3 units to maximize *The Writing Revolution* analytical depth.

---

## 7. Key Pitfalls and Playwright / Puppeteer Visual QA Checklist

A 50-site empirical WCAG 2.2 audit found that configured automated scanners missed 100% of `2.4.11 Focus Not Obscured` failures and 81.3% of `2.5.8 Target Size` failures, and `axe-core` includes no static rule for sticky-header focus occlusion. Automated CI suites must therefore pair standard `axe` checks with real keyboard-event and bounding-box geometry tests while avoiding five high-frequency implementation traps.

### Critical Implementation Pitfalls to Avoid

1. **Calling `element.focus()` instead of dispatching real `Tab` keys in Playwright:** Chromium's programmatic `focus()` centers elements vertically and masks sticky-header occlusion; tests must walk the page using `page.keyboard.press('Tab')` and `Shift+Tab`.
2. **Hiding collapsed controls with `opacity: 0` or `pointer-events: none`:** Elements remain keyboard-focusable and confuse screen-reader and keyboard users; always apply `display: none`, `hidden`, or the HTML `inert` attribute to closed drawers and hidden mobile bars.
3. **Leaving headers fixed at 200%–400% browser zoom:** Low-vision pupils frequently magnify pages to `200%+`, causing sticky headers to consume the viewport; implement WCAG Technique C34 (`@media (max-height: 500px)`) to un-stick the `56px` bar automatically whenever vertical viewport height contracts.
4. **Using translucent `backdrop-filter` sticky headers:** Semi-transparent headers lower contrast over scrolling text and images, causing visual interference; keep the sticky lesson bar 100% opaque with a clear `1px` bottom separator.
5. **Allowing legacy `___` stems to bypass Tier 3 sanitization:** Until all 49 unit JSON files are hand-edited, test the client-side sanitizer explicitly against `___`, `...`, and `[blank]` strings so no fill-in-the-blank template ever renders inside the SEND Workspace.

### Automated & Manual Verification Checklist (Pass / Fail)

| QA Category | Test Condition & Viewport | Pass Criterion (Measurable Threshold) | Playwright / QA Verification Method |
| :--- | :--- | :--- | :--- |
| **1. Sticky Chrome Ceiling** | `1440×900`, `1280×800`, `390×844` (scrolled to `y = 1000px`) | Sticky height `≤ 56px` (`≤ 7.0%`) desktop/laptop; `0px` mobile scroll-down & `≤ 48px` (`≤ 5.7%`) mobile scroll-up; `≤ 44px` Smartboard | Sum `getBoundingClientRect().height` of all visible `position: sticky\|fixed` elements |
| **2. Above-the-Fold Stage 1 Start** | Initial load (`y = 0`), GCSE `weimar_nazi_germany` L1, KS3, KS2 | First `<p>` of Stage 1 starts at `y ≤ 350px` (`1440×900` & `1280×800`), `y ≤ 420px` (`390×844`), `y ≤ 160px` Smartboard Presenter | `page.locator('.stage-1 p').first().boundingBox().y` |
| **3. Control Density & Zero Duplicates** | GCSE L1 (`1440×900` & `1280×800` SEND Mode) | Visible `<button>` + `<summary>` `≤ 50` (Pupil) and `≤ 56` (SEND Mode); `≤ 3` visible controls per collapsed Stage card; `0` duplicate `Games Hub`, `Plenary`, `Snap`, `Viva`, or `Source Tour` controls | Count visible interactive nodes; assert canonical selector uniqueness (`count() === 1`) |
| **4. Zero Deleted Features** | Feature crawl across GCSE, KS3, KS2 (Staff ON + OFF) | `100%` of mapped features in Section 2 resolve and open with zero console errors | Automated click-through manifest covering `Resources ▾`, `Staff ▾`, Launchpad, `Source A–E`, Workbook, and Consolidate |
| **5. WCAG 2.2 2.4.11 Focus Not Obscured** | Real `Tab` & `Shift+Tab` walk (`1280×800` & `390×844`) | `0` focusable controls have `visibleRatio === 0` behind sticky chrome or Docked Workspace; `scroll-padding-top ≥ stickyHeight + 16px` | Real keyboard `Tab` loop verifying `document.elementFromPoint()` at active element centre + header bounding box |
| **6. WCAG 2.2 2.5.8 & KS2 44px Targets** | All non-inline interactive controls | `≥ 24×24px` (or non-overlapping `24px` spacing circle) on KS3/GCSE; `≥ 44×44px` on all KS2 routes and mobile touch controls | Custom Playwright bounding-box geometry audit + `AxeBuilder.withRules(['target-size'])` |
| **7. SEND Split-Pane Non-Occlusion** | `1280×800` Laptop Mode ON, Stage 1 `Write` open | Stage 1 prose (`width ≥ 480px`) and Docked Writing `<textarea>` (`width ≥ 360px`) have `0px` bounding-box overlap; Spotlight trigger hidden (`count() === 0`) | Assert disjoint rectangles (`leftBox.x + leftBox.width ≤ rightBox.x`) |
| **8. Anti-Blank-Copy Guardrail Integrity** | `1280×800` Laptop Mode ON → Select Tier 3 Starter → Type nothing / Type `___` | Selecting a 9-word Tier 3 starter shows `Your own words: 0` and amber coaching pill; typing `___` triggers placeholder cue; typing `≥ 8` original words sets `Ready`; `0` external AI network requests | `page.route('**/*', ...)` asserting zero AI API calls + live DOM text assertions |
| **9. Smartboard 6m Projection Legibility** | `1920×1080`, `data-mode="present"` | Computed `font-size` of Stage prose `≥ 36px` (`≥ 32px` hard floor on dense dual frames; `≥ 42px` in Spotlight); contrast `≥ 7:1`; global nav and pupil controls `display: none` | `getComputedStyle(el).fontSize` + contrast check |
| **10. KS2 ICO Code & Zoom Reflow** | `ks2_romans` L1 at `100%`, `200%` zoom, and `320px` width | `0` exam-board strings (`1HI0`, `8145`, `J198`, `GCSE`), `0` ranking/leaderboard elements, `0` hover-only popovers (`mouseover` opens nothing; `click` opens), `0px` horizontal overflow at `320px` / `200%` zoom, sticky bar un-fixes at `height ≤ 500px` | Text assertions, hover vs. click event tests, and `document.documentElement.scrollWidth <= window.innerWidth` |
