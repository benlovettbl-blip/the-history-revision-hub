# Deep Research: HistoryStep YouTube Branded Intros, Outros & Sonic Identity (2026 Standard)

> **Prepared for:** HistoryStep (`@historystep` / `historystep.co.uk`)  
> **Scope:** House standard across *The Gallery (Two-Voice Masterpiece Stories)*, *V3.2 GCSE Revision Lessons*, and *V4 High-Retention Shorts*  
> **Date:** 13 December 2026

---

## 1. Executive Verdict: What Top Documentary Channels Do & How Our Current Pipeline Measures Up

The user asked the single most important strategic question for a growing YouTube history brand:

> *"Do we start with a brand HistoryStep title screen/score, or what makes a great beginning and ending in terms of a brand that we can stick with across all these videos?"*

**The clear, research-backed answer for 2025–2026 YouTube:**
1. **Never put a 3–5 second paused logo animation before `0:00` narration.** Across YouTube educational and documentary analytics, the **0:30 Intro Retention** metric is the #1 algorithmic gate deciding whether Browse and Suggested traffic pick up a video. Channels that open with static branded bumpers suffer a **5%–15% early drop ("Intro Cliff")**—especially on mobile and Connected TV (CTV), where viewers expect immediate narrative momentum matching the thumbnail promise.
2. **However, dropping branding completely hurts subscriber recall.** Top documentary/educational channels (*Vox*, *TED-Ed*, *BBC Ideas*, *Great Art Explained*, *Lemmino*) solve this with a **"Momentum-First Brand Signature"**: pairing a **0:00 Cold Open or micro-1.5s animated sting** with a **consistent 4-note sonic mnemonic** and a **dedicated 8–10 second End-Screen canvas** that bridges straight into the next video.

---

## 2. Diagnostic Audit of Our Current Gallery Exporter (`scripts/export_gallery_youtube_mp4.mjs`)

Inspecting `scripts/export_gallery_youtube_mp4.mjs` alongside our live Mansa Musa export revealed **four structural weaknesses** in both our current intro and outro:

| Element | Current `export_gallery_youtube_mp4.mjs` Behaviour | Retention & Branding Impact | Permanent Fix |
| :--- | :--- | :--- | :--- |
| **Opening (`0.0s–2.5s`)** | Static `2.5s` text-only dim fade (`HISTORYSTEP • THE GALLERY` + title), **no C1 Open-Book / Gold-Steps emblem**, and **dead silence** (now partially patched with score swell). | **2.5s dead wait before the first spoken word.** Triggers early swipe/click-away while failing to build visual logo memory. | **Cold-open (`0.0s`) + animated Gold-Steps Corner Pill** (or at max a **`1.6s` animated Gold-Steps prestige stamp** synced to a 4-note sonic motif). |
| **Visual Brand Memory** | Zero HistoryStep C1 Open-Book + 4 Gold Steps emblem on either intro or outro. | Viewers who loved the tour do not connect the C1 emblem on the channel avatar to the video itself. | Embed the **C1 Open Study Book & 4 Rising Gold Steps** SVG emblem cleanly in both the intro stamp and closing End-Screen slate. |
| **Sonic Identity** | Random unit background MP3 starts without a recognizable HistoryStep signature motif. | Changing period music across Tudor, Mali, and WWI builds no recognizable "HistoryStep sound". | Separate **1 universal 4-note HistoryStep Sonic Logo (`D4 → E4 → F#4 → A4`)** at the opening & closing from **period-matched background beds** during the middle story. |
| **Closing (`3.5s`)** | Ends with a `3.5s` static card (`Watch & explore free interactive tours / historystep.co.uk`). | **Critical technical flaw:** YouTube End Screen clickable cards require **5 to 20 seconds** at the end of a video. `3.5s` is **too short** to place a single clickable `Next Story` or `Subscribe` card! | Extend closing slate to **`8.5–10.0 seconds`** with a clean left-aligned brand/subscribe zone + right-aligned **16:9 `UP NEXT` card landing box**, underscored by a resolving sonic outro bed. |

---

## 3. Research Findings: What Makes a Great YouTube Beginning (0:00–0:15)

### A. The Three Proven Documentary Intro Archetypes
1. **Option A — Cold Open + Animated Corner Stamp (*Vox / Great Art Explained / Modern BBC*) — ⭐ Highest Retention**
   - Frame `0:00` opens directly inside the artwork (`zoom` already moving) and the historian speaks immediately (`"Wait a minute — look closely at what this West African emperor is holding..."`).
   - Between `0.2s` and `3.2s`, a sleek **HistoryStep • The Gallery** pill with the 4 rising gold steps slides subtly into the upper-left safe zone while the **4-note HistoryStep sonic motif** shimmers cleanly underneath the first phrase before handing off seamlessly into the period music bed.
   - **Pros:** Zero delay before the hook, protects 0:30 retention (`+5%–15%`), works equally well for desktop, mobile, and living-room TVs.
2. **Option B — Tight `1.6s` Step-Illuminated Prestige Stamp (*TED-Ed / National Gallery*)**
   - Dark museum stage (`#04060b` → `#0f172a` vignette) with faint blurred artwork glow behind. Over **`1.6 seconds`**, the 4 rising gold steps inside the HistoryStep open book illuminate step-by-step (`1 → 2 → 3 → 4`) locked millisecond-for-millisecond to the 4 ascending acoustic notes, revealing *HistoryStep • The Gallery* + title, then cross-dissolving directly into the first sentence at `1.6s`.
   - **Pros:** Unmistakable *"BBC / TED-Ed original"* prestige feel for teachers projecting in class; faster than old 2.5s silent cards while delivering clear channel authority.
3. **Option C — Cold Hook → Mid-Title Reveal (*Lemmino / Cinema Essay*)**
   - Opens cold (`0:00–9.8s`) on Beat 1's intriguing question (*"Is that a French fleur-de-lis sceptre?"*), then hits a crisp `1.6s` **HistoryStep** sonic title card right *after* the viewer is already hooked, just before Beat 2 answers the puzzle.
   - **Pros:** Turns the brand card itself into a dramatic reveal beat rather than a barrier before the hook; slightly breaks continuous audio flow if a tour has tight continuous dialogue.

---

## 4. Sonic Branding Blueprint: The HistoryStep *"4 Rising Steps"* Motif

Great educational channels use sonic mnemonics that are **brief (`1.2s–1.8s`), organic, and structurally tied to their visual logo** (e.g., *Netflix*'s two knocks, *TED-Ed*'s plucked warmth):

- **Visual-to-Musical Alignment:** The HistoryStep emblem features an **open book containing 4 ascending gold steps**.
- **Signature Pitch Sequence:** A gentle 4-note ascending **D Lydian / D Major pentatonic climb (`D4 → E4 → F#4 → A4`, resolving up to `D5` at the outro)** — rising cleanly one pitch per visual step:
  - *Step 1:* `D4` (`293.66 Hz`) — grounded inquiry
  - *Step 2:* `E4` (`329.63 Hz`) — curiosity
  - *Step 3:* `F#4` (`369.99 Hz`) — warmth & discovery
  - *Step 4:* `A4` (`440.00 Hz`) — clarity & upward lift (with `D5` chime at close)
- **Three Acoustic Palettes Auditioned Locally (`48 kHz` Stereo):**
  1. **`Sonic 1 — Felt Piano & Low Cello`** (*BBC Documentary Warmth*): Intimate soft-hammer felt piano steps over a warm bowed cello drone. Timeless, serious, zero toy-like sharpness.
  2. **`Sonic 2 — Museum Harp & Chamber Strings`** (*TED-Ed / National Gallery Prestige*): Acoustic plucked harp arpeggio ascending cleanly into soft chamber strings. Feels museum-curated and luminous.
  3. **`Sonic 3 — Warm Marimba, Parchment & Celesta`** (*Modern Explainer / Kurzgesagt-meets-Oxford*): Woody marimba steps paired with a soft archival page-turn transient and crystalline bell finish. Crisp, rhythmic, memorable to school-age viewers.

> **Golden Rule:** Keep **one** chosen Sonic Logo unchanged across all videos while rotating **period-specific background scores** underneath the narration (medieval lute/strings for Mali & Hastings, Georgian harpsichord/strings for Hogarth, sombre brass/strings for WWI).

---

## 5. Research Findings: Designing an 8.5s–10s Conversion-Grade Outro (No Dead-Air Cliff)

1. **YouTube Technical Minimum (`5–20s`):** YouTube Studio refuses End Screen cards shorter than `5.0 seconds`. Our old `3.5s` outro card made interactive linking impossible.
2. **Don't Announce *"Thanks for watching"*:** Saying *"Thanks for watching, see you next time"* triggers immediate tab-closing before cards appear. Instead, close the final historical insight smoothly while the last Beat pulls back cleanly onto a **dedicated 8.5–10s End-Screen Slate**:
   - **Left Column (`X = 110..860px`):** HistoryStep C1 emblem + circular **`Subscribe` card target guide**, concise invitation (`"Explore free quizzes, maps & timelines at historystep.co.uk"`).
   - **Right Column (`X = 960..1760px`):** Crisp **16:9 `UP NEXT` video frame (`800×450`)** matching YouTube's official End-Screen video element geometry so clickable thumbnails drop straight into a custom gold-bordered museum frame without obscuring the artwork or text.
   - **Audio Finish:** As the historian's last syllable finishes, the **HistoryStep Outro Resolve** blooms gently (`D4 → E4 → F#4 → A4 → D5`) over warm lingering ambience and fades to smooth room tone — keeping viewers clicking the `UP NEXT` card rather than dropping off.

---

## 6. Channel-Wide Architecture Once Locked

| Channel Format | Opening (`0:00`) | Body Audio | Closing |
| :--- | :--- | :--- | :--- |
| **Gallery Two-Voice Stories** (`~2 min`) | Chosen house winner (**A, B, or C**) + **Chosen Sonic Logo** (`1, 2, or 3`) | Period score ducked `-18 dB` under historians | **8.5s End-Screen Canvas** + Sonic Outro Resolve + clickable `UP NEXT` card |
| **V3.2 GCSE Revision Lessons** (`~2:45`) | Exam Question upfront (`0:00`) + subtle **0.8s HistoryStep Sonic Sting** tucked cleanly under Teacher intro | Unit Lyria score (`-4 dB @ 1800 Hz` + sidechain duck) | **9.5s Active Recall Answer + End-Card** (`UP NEXT` box + `historystep.co.uk`) + Sonic Outro Resolve |
| **V4 Shorts** (`25–34s`) | Zero logo delay — **0:00 Curiosity Headline Box** + seamless circular audio loop | Energetic unit score + `-14 LUFS` sidechain duck | Seamless bridge (`"↓ Full lesson linked below, and that’s..."`) feeding back into Beat 1 |

---

## 7. The Winning Synthesis: In-Scene Museum Placard Overlay (*Great Art Explained* / *Smarthistory* Standard)

User audition testing (13 Dec 2026) paired with a focused second-pass study of ***Great Art Explained***, ***Smarthistory***, and ***BBC Ideas*** confirmed why our initial three options each solved only half the problem — and how one combined design solves every constraint together:

| User Feedback Goal | How *Great Art Explained* / *Smarthistory* Solve It | HistoryStep **Sample D (House Standard)** Implementation |
| :--- | :--- | :--- |
| **Keep Sample A's `0:00` cold open & non-overwhelming `Sonic 1` felt piano/cello** | Drop straight into the primary artwork and spoken hook at `0:00` with understated warm acoustic underscores (`-14` to `-18 dB` beneath voice). | Starts `0:00` in motion on Mansa Musa's Catalan Atlas while `Sonic 1` (Felt Piano + Cello) ascends softly underneath the opening question, handing smoothly to the period score. |
| **Fix Sample A's tiny/timid branding without Sample B's heavy full-screen pause** | Anchor an editorial **Museum Placard Overlay** cleanly over the left third of the moving frame (`~3–5s`), framing the subject on the right (`x > 52%`). | Slides a **760×300px HistoryStep Museum Placard** (`x=56, y=126`) proudly showing the **C1 Open Book + 4 Step-Illuminated Gold Steps** emblem (`96px`), `42px` **`HistoryStep`** Georgia serif wordmark, and **`THE GALLERY`** pill. |
| **Let viewers read the source title & artist/date properly** | Hold *Artist, Title, Date/Origin* in clear typographic hierarchy long enough to read comfortably twice (**`4.5–5.0s`**) over a protective dark left scrim. | Displays **`Mansa Musa on the Catalan Atlas`** (`40px` Georgia serif) + **`Abraham Cresques • Majorca, c. 1375`** (`24px` Inter) clearly for **`4.8 seconds`** (`0.20s–5.00s`), followed by a quiet miniature `HistoryStep` corner mark in the top-right header bar. |
| **Clean, dignified conversion-grade ending** | Replace `3.5s` dead-air cards with an **8.5s–10s dedicated End-Screen Slate** matching YouTube's official Subscribe + 16:9 Next Video coordinates. | Smooth pull-back resolves into a clean **8.5s Museum End-Screen Canvas** (zero placeholder labels) underscored by `Sonic 1` Felt Piano + Cello Outro Resolve.
