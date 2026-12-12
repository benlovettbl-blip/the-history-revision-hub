# V4 High-Retention YouTube Shorts Visual & Editorial Blueprint (`The History Revision Hub`)

> **Archived:** 11 Dec 2026 | **Mirrored to:** `G:\My Drive\Antigravity Projects\Deep Research\deep_research_youtube_shorts_v4_spec.md`
> **Target Pipeline:** `scripts/render_youtube_shorts_v4.mjs` (`1080×1920`, Node.js + `sharp` + `ffmpeg` + `libass` + British neural/Studio TTS)

Redesigning **The History Revision Hub** Shorts pipeline (`render_youtube_shorts_v4.mjs`) from its current V3 slide-deck layout to a native full-bleed `1080×1920` documentary-and-diagram architecture directly resolves the channel’s two critical bottlenecks: a **9–15 second swipe-away cliff** (`11.4s` weighted Average View Duration; `32.0%` weighted Average Percentage Viewed across the five tracked uploads, alongside `32.6%` overall UK view percentage) and a **near-zero conversion rate** (`1,113` total views yielding `0` subscribers and `2` content-link clicks).

Channel telemetry reveals an exact mechanical link: V3 renders only three static text beats across a `38.0s` mean runtime (`12.7s` per beat) inside a boxed horizontal layout that wastes `34.2%` of vertical height on flat navy void. Mobile viewers (`75%` of channel traffic) judge this layout in the opening two seconds as a recycled classroom PowerPoint slide rather than native vertical video, triggering mass swipe-aways before the second beat even loads.

The engineering specification below replaces every V3 defect with a 100% programmatic Node.js + `sharp` + `ffmpeg` + British neural/Studio TTS pipeline aligned with 2025–2027 YouTube Shorts ranking mechanics. It establishes a **24–30 second** target runtime, a **165–180 WPM** energetic British delivery stripped of dead air, visual pattern interrupts every **1.8–3.0 seconds** alternating authentic Public Domain archival media with Oliver Caviglioli-aligned dual-coding vector cards, **2–4 word kinetic `libass` karaoke captions** optically centered inside the 2026–27 Related Video safe zone, and a **seamless circular audio/visual loop** built to lift Average Percentage Viewed toward `95–110%+`.

> **Evidence Caveats:**
> 1. YouTube publishes no fixed universal numeric thresholds for *Stayed to Watch* or *Average Percentage Viewed*—nor does any independent public benchmark isolate UK GCSE History Shorts retention—so quantitative expansion gates below reflect third-party 2025–2026 creator datasets and should be calibrated against your own rolling 10-upload median.
> 2. YouTube publishes no locked pixel table for organic Shorts UI overlays, requiring V4 layouts to anchor essential text inside a conservative hybrid of Google’s published vertical ad safe zone and October 2026 real-device organic measurements.

---

## Executive Audit: Before (V3) vs. After (V4) Visual & Retention Specification

| Dimension | Current V3 Pipeline (Measured Telemetry & Audit) | V4 Redesign Blueprint (Target Spec for `render_youtube_shorts_v4.mjs`) | Primary Mechanism of Gain |
| :--- | :--- | :--- | :--- |
| **Canvas Utilization (`1080×1920`)** | `34.2%` dead flat navy void (`228px` top + `428px` bottom); archival image occupies `30.9%` (`1000×640`) | `100%` full-bleed archival canvas or editorial split-stack (`0%` dead navy void) with feathered dark vignettes | Removes the "recycled slide" visual cue at `0:00`, lifting Stayed to Watch |
| **Portrait & Landscape Aspect Handling** | Portraits squeezed into `1000×640` horizontal box with muddy grey blurred pillarboxes | Portraits: full-bleed 4×-upscaled Ken Burns zoom/pan; Landscapes: full-width pan-scan or top-bleed editorial stack | Zero blurred sidebars; smooth forward pixel motion without `zoompan` jitter |
| **Visual Framing & Alignment** | Box-inside-box gold borders; `895px` caption box misaligned by `105px` (`52.5px/side`) under `1000px` image | Borderless full-bleed layers with strict optical column alignment inside `X=60..888` (`828px` safe width) | Native documentary polish credible to both 14–16yo pupils and UK History teachers |
| **Pattern-Interrupt Cadence** | `3` static beats over `35–42s` (`12.7s` mean static hold) | `9–12` distinct visual beats over `24–30s` (`1.8–3.0s` per cut/graphic flip) | Breaks the `9–15s` swipe-away cliff by resetting visual attention before boredom builds |
| **Dual-Coding Pedagogy** | `0` diagrammatic visuals; dense prose walls | Alternates archival primary evidence with Caviglioli causal arrows, Hero Stat cards, and Grade 4 vs Grade 9 micro-cards | Builds double memory trace (visuospatial + phonological) without cognitive overload |
| **Typography & Captions** | Static `39px` Georgia serif header + 5-line `24–30px` static paragraph box | `2–4` words/chunk kinetic ASS karaoke captions (`Montserrat ExtraBold`, `72px` at `PlayResY=1920`, `#FCC934` active pop) | Captures muted mobile scrollers (up to `85%` in industry surveys) and anchors eye-tracking |
| **Runtime & Loop Architecture** | `35–42s` (mean `38.0s`), flat ending with hard drop-off | `24–30s` tight arc ending in a seamless circular verbal/visual loop back to `0:00` | Compresses abandonment window while harvesting natural replay watch time |
| **Narration Pacing & Audio Mix** | Slower lecture cadence, untrimmed pauses, static music bed | `165–180 WPM` energetic British neural/Studio TTS, `silenceremove` breath-stripping, `sidechaincompress` ducking, two-pass `-14 LUFS` | Matches high-retention Shorts vocal urgency and YouTube loudness parity |
| **Funnel & Website CTA** | Unclickable `21px` on-screen URL; `0` subs & `2` content-link clicks across `1,113` views | Native Related Video open-loop pointer (`Y=1350–1398`) to V3.2 long-form lesson + Channel Profile link hub + binary pinned quiz | Complies with YouTube’s non-clickable Shorts URL policy and routes traffic to clickable surfaces |
| **Target Retention Benchmarks** | `11.4s` AVD \| `32.0%` APV \| `100–300` seed ceiling | `>= 75%` Stayed to Watch \| `90–110%+` APV \| `2,000–10,000+` expansion waves (third-party targets) | Unlocks multi-wave Shorts Feed expansion beyond exploratory seed cohorts |

---

## Pillar 1: Breaking the 100–300 View Seed Ceiling in the 2025–2027 Shorts Algorithm

On March 31, 2025, YouTube changed public Shorts views to count every start or replay with zero minimum watch time (extended across long-form, live, and podcasts on August 24, 2026). However, Partner Program eligibility, ad revenue sharing, Average View Duration (AVD), and Average Percentage Viewed (APV) remain calculated strictly on **Engaged Views**. Always diagnose V4 uploads inside YouTube Studio’s Advanced Mode via **Engaged Views**, **Stayed to Watch %**, and the **Audience Retention curve**.

YouTube tests every Short asynchronously through multi-wave seed cohorts (`100–300` feed impressions on a `0`-sub channel). Because APV is measured among engaged viewers, `32.0%` APV reveals a double failure: instant scrollers swipe past V3’s slide-deck frame, and even engaged viewers abandon around `11–15s` during V3’s `12.7s` static first beat.

| Distribution Tier | Stayed to Watch % | Average Percentage Viewed (24–30s) | Secondary & Satisfaction Signals | Operational Diagnosis & Action |
| :--- | :--- | :--- | :--- | :--- |
| **Seed Ceiling (`100–300` views)** | `< 60%–65%` | `< 65%` (current V3 sits at `32.0%`) | Minimal likes/shares; sharp early drop | First frame fails visual test or static beat drags; rebuild `0–2s` hook and cut beat length |
| **Wave 2 Expansion (`1,500–3,000` views)** | `70%–75%+` | `75%–90%` | Healthy Engaged View ratio, early saves/comments | Seed test passed; feed expands to broader UK GCSE/History lookalike cohorts |
| **Breakout Multi-Wave (`10,000+` views)** | `80%+` + strong hold past `3s` | `95%–110%+` (`10–20%+` replay/loop rate) | Shares (strongest secondary signal), saves, sub conversions | Algorithmic re-testing days/weeks post-publish; replicate hook archetype and pacing template |

**Policy & Economic Imperatives (2025–2027):**
* **Originality & Inauthentic Content:** October 1, 2026 Shorts ranking update prioritizes original content alongside YouTube’s Inauthentic Content policy (July 15, 2025). Transforming Public Domain archival media with bespoke British scripts, original Caviglioli diagrams, and dynamic pacing places V4 inside the rewarded original tier.
* **Commercial Role:** From February 1, 2027, YPP requires `20M` qualified Shorts views in 90 days (or `8,000` watch hours), and Shorts RPM sits around `$0.03–$0.07` per 1,000 views vs `$4–$25` for long-form. V4 Shorts must operate strictly as a top-of-funnel discovery and subscriber engine feeding **V3.2 long-form lessons** and `historyrevisionhub.co.uk`.

---

## Pillar 2: Full 9:16 Visual Architecture & Mobile Redesign

### Exact 2026–27 YouTube Shorts `1080×1920` Safe-Zone Pixel Map

| Canvas Region (`1080×1920`) | Exact Pixel Coordinates | Dimensions (`W × H`) | YouTube UI Obstruction Risk | V4 Permissible Visual Content |
| :--- | :--- | :--- | :--- | :--- |
| **Top Exclusion Margin** | `X: 0..1080, Y: 0..280` | `1080 × 280` (`14.6%`) | Status bar, Search, Cast, 3-dot menu (`180–288px`) | Full-bleed darkened archival background + soft top vignette (`#0B1220` `82% → 0%`) only; zero text/faces |
| **Left Bleed Margin** | `X: 0..60, Y: 0..1920` | `60 × 1920` (`5.6%`) | Tall-screen horizontal crop (`~55px` on iPhone 14 Plus) | Full-bleed archival background/grain only; zero text |
| **Right Rail Exclusion** | `X: 888..1080, Y: 0..1920` | `192 × 1920` (`17.8%`) | Heart, Comment, Share, Remix, Audio thumbnail (`170–192px`) | Full-bleed archival background only; zero text/numbers/nodes |
| **Zone A: Top Hook / Unit Pill** | `X: 60..888, Y: 290..415` | `828 × 125` | Clear across organic, Related Video, and Google Ads | 3–5 word curiosity/date anchor pill (`1921 PROPAGANDA CLUE`, `GCSE EXAM UPGRADE`) |
| **Zone B: Focal Subject & Caviglioli Stage** | `X: 60..888, Y: 430..1145` | `828 × 715` | `100%` unobstructed focal core on every mobile & TV | Portrait faces/eyes (`Y=450–800`), archival pans, Hero Stat cards, Caviglioli causal arrows, Grade 4/9 cards |
| **Zone C: Kinetic Caption Band** | `X: 60..888, Y: 1170..1345` | `828 × 175` | Clear above organic Related Video pill (`Y=1400+`) | 2–4 word kinetic ASS karaoke captions optically centered at `X=474px` (exact midpoint of `60..888`) |
| **Zone D: Related Video Bridge Cue** | `X: 60..888, Y: 1350..1398` | `828 × 48` | Immediately above Related Video pill (`Y=1400–1470`) | Final `2.5–2.7s` only: crisp downward arrow + `Full Weimar 1919–23 Lesson` cue |
| **Bottom Exclusion Margin** | `X: 0..1080, Y: 1400..1920` | `1080 × 520` (`27.1%`) | Related Video pill, `@channel`, Subscribe, 2-line title, scrubber (`460–672px`) | Full-bleed archival background + strong bottom vignette (`#0B1220` `0% → 92%`) only; zero burned-in URLs |

### Handling Portrait vs. Landscape Archival Media Without Pillarboxes
Inspect `width / height` via `sharp().metadata()` and route deterministically:
1. **Vertical Portraits & Squares (`aspectRatio <= 1.15`):** Full-bleed `1080×1920` documentary push-in/pull-out. Smart-crop so eyes sit in `Y=450–800`; apply soft charcoal vignettes (`#0B1220`, `82% → 0%` at top `Y=0..340` and bottom `Y=1180..1920`). **Pre-upscale `4×` before `zoompan`** and explicitly center `x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'` to eliminate `zoompan` micro-jitter. Alternate push-ins (`1.00× → 1.10×`) with pull-outs (`1.10× → 1.00×`).
2. **High-Res Landscapes (`aspectRatio > 1.15`, `height >= 1200px`):** **Archival Pan-Scan** — scale height to `1920px` and pan smoothly horizontally across a `1080×1920` viewport over `2.5–3.2s`.
3. **Tighter Landscapes / Annotated Evidence:** **Editorial Split-Stack** — span full-width (`1080px` edge-to-edge) across `Y=200..940` with soft `120px` feathered top/bottom gradients dissolving seamlessly into deep archival slate (`#0F172A`, `Y=880..1920`). Zero borders, zero sidebars; Zone B lower safe core (`Y=930..1145`) hosts vector labels/causal strips directly adjacent to the photo.
4. **Documentary Finish Pass:** Mild archival contrast grade (`eq=contrast=1.08:saturation=0.72`) + luma-only temporal film grain (`noise=c0s=7:c0f=t+u`).

### Caviglioli Dual-Coding Graphics (`Archival → Graphic → Archival`, 9–12 beats @ `1.8–3.0s`)
* **Hero Stat / Escalation Card (`2.2–2.8s`):** One massive numeral (`Montserrat Black`, `160–210px`, `#FCC934` or `#F8FAFC`, e.g., `50 → 3,000`) + 3-word uppercase context tag (`NSDAP MEMBERSHIP • 1920`).
* **Caviglioli Causal Arrow / Domino Card (`2.5–3.2s`):** 2–3 clean nodes + directional arrows (`#38BDF8` or `#FCC934`) revealed progressively (`Node 1` at `t+0.0s`, arrow + `Node 2` at `t+1.1s`).
* **2-Column Strategic / Myth-vs-Fact Flip (`2.8–3.4s`):** Symmetrical left/right cards inside `X=60..888` (`SUIT • RESPECTABILITY` vs `SA • STREET FORCE`).
* **Grade 4 vs. Grade 9 Exam Micro-Card (`3.8–5.3s` across two rapid flips):** Flip A (amber `#FA903E`, `GRADE 4 • DESCRIPTION`) → Flip B (emerald `#81C995`, `GRADE 9 • AO2 CAUSATION`).

---

## Pillar 3: Kinetic Typography & `libass` Caption Engineering

| Engineering Parameter | Exact V4 Specification (`1080×1920`) | Rationale & `ffmpeg`/`libass` Caveat |
| :--- | :--- | :--- |
| **Chunk Density** | `2–4` words/phrase (cap `18–22` chars/line; 1 line preferred, 2 max) | Prevents vertical jumps; tracks cleanly at `175 WPM` |
| **Word Timestamp Engine** | Native TTS word boundaries (`edge-tts` / Azure Speech) or `WhisperX` (`wav2vec2`) on cleaned WAV | Eliminates `50–150ms` raw Whisper drift |
| **Primary Font Family** | `Montserrat ExtraBold` (fallback: `Inter ExtraBold` / `Arial Black`), uppercase hooks/dates | Wide counters survive 1080p H.264 compression |
| **ASS Canvas & Font Size** | `PlayResX: 1080`, `PlayResY: 1920`; `Fontsize: 72` (`68–76px`) | Hits proven `55–75px` vertical mobile sweet spot |
| **Horizontal & Vertical Anchor** | `\an5\pos(474, 1255)` (or `\an2\pos(474, 1320)` for 2 lines) inside `X=60..888` | `X=474` midpoint keeps widest lines clear of `192px` right rail |
| **Active-Word Highlight** | White base (`&H00FFFFFF&`) → Editorial Gold (`#FCC934` = ASS BGR `&H0034C9FC&`) via `{\k}` + `\fscx108\fscy108` pop | ASS uses reversed `AABBGGRR` hex; `108%` pop stays authoritative |
| **Readability Backing** | Dark slate stroke (`Outline=5`, `#0B1220` = `&H0020120B&`) + `Shadow=3` (`&H80000000&`); optional dark pill over white documents | Legible over bright 1920s newsprint without boxy cards |
| **Non-Collision Guardrail** | Hard vertical partitions: Zone A (`290–415`), Zone B (`430–1145`), Zone C (`1170–1345`), Zone D (`1350–1398`) | Zero collisions with headers, diagrams, or bottom Related Video UI |

---

## Pillar 4: Optimal Runtime, Script Arc & Seamless Loop Mechanics

* **Primary Launch Sweet Spot (`24–28s`):** Formats 1 (Anomaly) & 2 (Grade 4 vs Grade 9). Highest completion and loop efficiency (`85–110%+` APV) for a `0`-sub channel, especially under YouTube’s teen Shorts Feed Timer.
* **Secondary Band (`28–32s` cap):** Strictly for Format 3 (3-Step Causal Dominoes).
* **Defer `45–58s`:** Hold until `> 5,000` subscribers; route deeper breakdowns to V3.2 long-form.

**Four-Phase Dramatic Arc (`24–30s`):**
1. **`0.0–2.7s`:** Visual + verbal anomaly hook (live kinetic captions frame 1, active Ken Burns push-in, zero greetings/logos).
2. **`2.7–19.8s`:** 5–6 escalating visual beats (`2.3–3.2s` each), alternating archival media with Hero Stats and Caviglioli arrows.
3. **`19.8–25.1s`:** Crisp GCSE Exam Payoff (Grade 4 Description → Grade 9 AO2 Causation).
4. **`25.1–27.8s`:** Related Video cue in Zone D (`Y=1350–1398`) + **seamless circular loop** (synthesize `beat9_text + " " + beat1_text` as ONE continuous WAV, slice cleanly at the exact zero-crossing between `"that's"` and `"why"`, place `"why..."` at `t=0.000s`, append `"Full Weimar lesson is linked below, and that's"` at `25.1s`, plus `0.25s` visual match-cut back to frame 0).

---

## Pillar 5: Scroll-Stopping Hooks & 3-Format UK GCSE Shorts Matrix

| Format Archetype | Target Runtime | Visual Structure & Dual-Coding Mix | Psychological Trigger | Best-Fit GCSE AO |
| :--- | :--- | :--- | :--- | :--- |
| **Format 1: Hidden Clue / Historical Anomaly** | `24–28s` | Full-bleed primary photo pan → subtle hairline label on authentic detail → 2-column split → Grade 9 takeaway | Visual contradiction / curiosity gap | AO3 Inference & Provenance + AO2 |
| **Format 2: Grade 4 vs. Grade 9 in 25s** | `22–26s` | Common misconception opener → 2-beat archival proof → sharp Amber-to-Emerald Grade 4/9 upgrade | Exam anxiety + grade-jump utility (high saves) | AO2 Analysis & Judgement (12/16m) |
| **Format 3: 3-Step Causal Domino** | `27–31s` | Hero Stat shock opener → 3 live-building Caviglioli causal arrows + archival maps/photos → final consequence | Structural clarity (1 visual chain) | AO2 Narrative Account & Consequence (8m) |

**Five Worked Multi-Unit UK GCSE Concepts:**
1. **Weimar & Nazi Germany (Format 1):** *Why Hitler Dressed Like a Banker in 1921* (40 chars)
2. **Elizabethan England (Format 2):** *Why English Cannons Didn't Sink the Armada* (42 chars)
3. **Anglo-Saxon & Norman England (Format 1):** *Why 60% of Yorkshire Was 'Waste' in 1086* (40 chars)
4. **Superpower Relations / Cold War (Format 3):** *How One Plane Every 62 Seconds Beat Stalin* (42 chars)
5. **Medicine in Britain (Format 1):** *Why Zero Beer Workers Died in Soho's 1854 Plague* (48 chars)

---

## Pillar 6: Voice, Pacing & Deterministic `ffmpeg` Audio Mastering

* **Shorts Speaking Rate:** `165–180 WPM` (~`78` written / `82` spoken words per `27.8s`); energetic BBC-documentary urgency without hyperactive TikTok shouting.
* **5-Stage `ffmpeg` Filtergraph:**
  1. **Zero-Breath Stripping (pre-alignment):** `silenceremove=start_periods=1:start_duration=0:start_threshold=-40dB:stop_periods=-1:stop_duration=0.15:stop_threshold=-38dB:stop_silence=0.12`
  2. **Stream Lock:** `aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo` on every input branch.
  3. **Voice Presence + SFX:** `highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=10:release=120`; 4–6 restrained SFX micro-hits via `adelay` (`-15` to `-18 dB` under voice: tick, paper rustle, stamp click, low-pass whoosh, soft chime).
  4. **Sidechain Music Ducking:** `[0:a]asplit=2[vox][sc];[bgm][sc]sidechaincompress=threshold=0.03:ratio=8:attack=15:release=500:makeup=1[bed];[vox][bed]amix=inputs=2:duration=first:normalize=0` (with `-stream_loop -1` on music). Note: `threshold=0.03` is linear amplitude (~`-30 dBFS`) and `release=500` stops audible pumping.
  5. **Two-Pass Linear Loudness (`-14 LUFS`):** Pass 1 `loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json -f null -` → parse JSON → Pass 2 with `linear=true` + explicit `-ar 48000`. Master video: `1080×1920`, `30/60fps`, H.264 BT.709, `10–12 Mbps`, `-movflags +faststart`, AAC `48 kHz`.

---

## Pillar 7: Funnel Conversion, Titles, Timing & Seasonality

* **1-to-1 Native Related Video Bridge:** Attach the matching V3.2 long-form lesson as the clickable Related Video in Studio (putting clickable `historyrevisionhub.co.uk/...` on Line 1 of the long-form video’s description). Never burn unclickable URLs into Shorts.
* **Channel Profile Link Hub & Shorts Series:** Feature `https://historyrevisionhub.co.uk` as Profile Link #1; group unit Shorts into YouTube Shorts Series seasons (e.g., *Season 1: Weimar & Nazi Germany 1918–39*).
* **Binary Active-Recall Pinned Comment (within 60s):** Pin a binary A/B question (*"Which mattered MORE — A) Hitler’s 1921 rebrand or B) The SA?"*) to trigger `2–4×` higher replies + background looping watch time.
* **Mobile-Safe Titles & Hashtags:** Front-load entity + anomaly inside `<= 48` chars; omit `#Shorts` from the title; place `Edexcel 1HI0, AQA 8145` in description Lines 1–2 and `3–5` niche hashtags at the bottom (`#GCSEHistory #EdexcelHistory #AQAHistory #WeimarGermany`).
* **UK Posting Cadence (GMT/BST):** Shorts at **`15:45–16:15` GMT/BST** (`4–5×/week`, Thu–Sun priority) to index right after UK school (`15:15`) and hit the `18:00–21:00` peak; V3.2 long-form lessons **Sunday `09:00` GMT/BST**. Surge daily Shorts mid-March through Summer 2027 GCSEs (`10 May – 18 June 2027`).

---

## Worked Engineering Script (`27.8s` — `Why Hitler Dressed Like a Banker in 1921`)

* **Title (`40 chars`):** `Why Hitler Dressed Like a Banker in 1921`
* **Pinned Binary Comment:** `GCSE Quick Check: Which mattered MORE to early Nazi growth (1919–23) — A) Hitler's 1921 rebrand or B) The SA brownshirts? Drop A or B 👇`
* **Runtime & Math:** `27.8s` | `78` written / `82` spoken words (`168.3` written / `177.0` spoken WPM) | `10` visual beats (`2.78s` mean duration)

| Beat & Time | Spoken Narration (Continuous Loop TTS) | Kinetic ASS Chunks (`X=474, Y=1255`) | Visual Layer & `sharp`/`ffmpeg` Spec (`1080×1920`) | Audio / SFX Cue |
| :--- | :--- | :--- | :--- | :--- |
| **Beat 1** `0.0–2.7s` | `"...why Hitler dressed like a businessman in 1921."` | `WHY HITLER DRESSED` → `LIKE A BUSINESSMAN` → `IN 1921` | Full-Bleed Portrait (`4×` zoompan `1.00→1.10`, eyes `Y=620`), vignettes, Zone A pill `1921 PROPAGANDA CLUE` | Seamless loop entry + soft tick (`-18 dB`) |
| **Beat 2** `2.7–5.6s` | `"In 1919, Drexler's party had fifty members."` | `IN 1919` → `DREXLER'S PARTY` → `HAD 50 MEMBERS` | Editorial Split-Stack: landscape Munich 1919 (`Y=200..940`) feathered into `#0F172A`; Zone B card `DAP • 1919 • 50 MEMBERS` | Paper rustle (`-16 dB`) |
| **Beat 3** `5.6–8.4s` | `"By 1920, Hitler's speeches reached three thousand."` | `BY 1920` → `HITLER'S SPEECHES` → `REACHED 3,000` | Hero Stat Card: massive `#FCC934` `50 → 3,000` (`170px`) + `NSDAP MEMBERSHIP • 1920` | Crisp stamp/click (`-15 dB`) |
| **Beat 4** `8.4–11.4s` | `"In July 1921, he ousted Drexler for control."` | `IN JULY 1921` → `HE OUSTED DREXLER` → `FOR CONTROL` | Caviglioli Causal Arrow Card: `[ANTON DREXLER]` (`8.4s`) → cyan arrow `543–1 VOTE` → `[HITLER: SOLE LEADER]` (`9.6s`) | Low-pass whoosh (`-16 dB`) |
| **Beat 5** `11.4–14.0s` | `"That tailored suit wasn't vanity; it was propaganda."` | `THAT TAILORED SUIT` → `WASN'T VANITY` → `IT WAS PROPAGANDA` | Full-Bleed Portrait Detail Pan (`1.18×` upward pan lapel → expression) + crisp hairline label `CALCULATED IMAGE` (no face circle) | Voice punch (sidechain dip) |
| **Beat 6** `14.0–17.2s` | `"The suit signalled respectability; his August SA crushed rivals."` | `THE SUIT SIGNALLED` → `RESPECTABILITY` → `HIS AUGUST SA` → `CRUSHED RIVALS` | Caviglioli 2-Column Split inside `X=60..888`: Left (`#38BDF8`, `14.0s`) `SUIT • RESPECTABILITY` vs Right (`#F87171`, `15.5s`) `SA (AUG 1921)` | Two micro-clicks (`14.0s`, `15.5s`) |
| **Beat 7** `17.2–19.8s` | `"Respectability won trust; discipline showed party strength."` | `RESPECTABILITY` → `WON TRUST` → `DISCIPLINE SHOWED` → `PARTY STRENGTH` | Full-Bleed Landscape Pan-Scan: 1920s Weimar crowd/rally scaled `1920px` tall panning right-to-left + luma grain | Subtle paper rustle (`-18 dB`) |
| **Beat 8a** `19.8–22.1s` | `"Grade 4 writes: 'Hitler gave good speeches.'"` | `GRADE 4 WRITES` → `"HITLER GAVE` → `GOOD SPEECHES"` | Grade 4 Micro-Card (`#FA903E`): `GRADE 4 • DESCRIPTION` → `"Hitler gave good speeches."` (`× AO1 CAP`) | Soft muted thud (`-16 dB`) |
| **Beat 8b** `22.1–25.1s` | `"Grade 9 links image to organisation and wider appeal."` | `GRADE 9 LINKS IMAGE` → `TO ORGANISATION` → `AND WIDER APPEAL` | Grade 9 Flip (`#81C995`): `GRADE 9 • AO2 CAUSATION` → `1921 Rebrand + SA → Broader Cross-Class Appeal` | Clean chime/pop (`-16 dB`) |
| **Beat 9** `25.1–27.8s` | `"Full Weimar lesson is linked below, and that's..."` | `FULL WEIMAR LESSON` → `IS LINKED BELOW` → `AND THAT'S...` | Match-Cut Loop (`0.25s` crossfade back to Beat 1 frame 0) + Zone D (`Y=1350–1398`) `↓ Full Weimar 1919–23 Lesson` pill | Continuous looping bed; zero silence gap into `0.0s` |
