---
name: OCR Ancient Atlas Tour Engine
description: Official publishing, 3-voice Classical casting, British BC/AD speech normalization, FFmpeg EBU R128 mastering, faster-whisper cue/caption/quote alignment, Eyes-First museum provenance, and Chromium QA standard for OCR GCSE Ancient History (J198) Guided Campaign Tours on HistoryStep.
---

# OCR Ancient Atlas Tour Engine — Canonical Publishing Standard

> **Applies to:** All interactive OCR GCSE Ancient History (J198) Guided Campaign Tours hosted inside `src/ocr_ancient_atlas.js` (`ocr_alexander`, `ocr_persian_empire`, `ocr_foundations_of_rome`, `ocr_cleopatra`).
> **Asset paths:** `public/data/ocr_atlas_tours/<unitId>.json`, `public/audio/ocr_atlas_tours/<unitId>/*.mp3`, `data/ocr_atlas_tours_hashes/<unitId>.json`.

---

## 1. Scholarly Tone & Anti-Gimmick Law
- Position every tour like a **BBC Radio 4 / British Museum / Oxford Classics seminar briefing** — restrained, authoritative, never edutainment or cartoonish.
- Ground every chapter in **OCR J198 prescribed literary & archaeological sources** (highlight *source disagreement*, e.g. Greek prose vs Near Eastern chronicle, moral biography vs military history, literary rumour vs official journal).
- Never invent translations, accession codes, dates, or quotes. Every Witness quote must trace to the verified unit dataset (`data/<unitId>.json`) or a documented primary edition.

## 2. 3-Voice Classical Cast (`scripts/studio_voice_registry.mjs`)
Always cast from the three permanent `CLASSICAL_SCHOLAR_VOICES` (never generic modern revision voices or browser TTS):
1. **`classical_historian_female`** — Lead Classical Historian (poised Oxford/BBC Radio 4 documentary narrator).
2. **`classical_literary_reader`** — Ancient Greek/Roman Source (dignified, understated baritone for literary witnesses such as Plutarch, Arrian, Diodorus, Herodotus, Livy).
3. **`classical_epigraphic_reader`** — Epigraphic / Near Eastern Reader (austere, dry, precise voice for cuneiform diaries, stelae, coins, and inscriptions).

- **Fallback policy:** If Gemini Batch TTS fails or returns a quota error during drafting, do **not** publish Edge-TTS fallback clips as a finished release — pause, report, and re-plan or queue in `.agents/tts_backlog.md`.

## 3. Script Pacing & Witness Ratio Laws
- **Hard Beat Ceiling:** Target `8–22s` per beat (absolute ceiling `<= 23s`; split longer finales into two distinct beats with fresh camera framing).
- **Witness Voice Ratio:** At least **`30%`** of all beats must switch away from the Lead Historian to `classical_literary_reader` or `classical_epigraphic_reader` so primary sources drive the narrative rather than serving as footnotes.
- **Unique Beat Labels:** Every beat MUST declare a concise, unique `label` (rendered in the right-hand beat index).
- **Exact Site Name Contract:** Every `highlightSite` (on the beat AND inside every `mapCues[]` item) MUST exactly match a `site.name` inside `OCR_ATLAS_CONFIGS.<unitId>.sites` in `src/ocr_ancient_atlas.js`.
- **Chapter Structure:** 4 Key Topic chapters (`KT1`–`KT4`) mirroring the atlas era filter buttons, total runtime `~4.5–5.5 min` across `18–24` beats.

## 4. Speech Normalization & EBU R128 Broadcast Mastering
Pipeline: `scripts/sync_ocr_atlas_tour_audio.mjs <unitId> [--force]`
1. **Speech layer only (captions stay academic print form):**
   - `expandBritishDatesForSpeech(s)` (`1 October` → `the first of October`).
   - `expandAncientYearsForSpeech(s)` (`356 BC` → `three fifty-six BC`, `305 BC` → `three oh-five BC`, `300 BC` → `three hundred BC`, `356–323 BC` → `three fifty-six to three twenty-three BC`, `AD 46–120` → `AD forty-six to one twenty`).
2. **Batch Synthesis:** `gemini-3.8-flash-tts:batchGenerateContent` (50%-off Batch API), hash-cached with `MASTERING_VERSION = 'v2-ebur128-64k'`.
3. **FFmpeg Broadcast Mastering Chain:**
   ```text
   highpass=f=80,lowpass=f=11000,afftdn=nf=-28,acompressor=threshold=-22dB:ratio=2.2:attack=15:release=180:makeup=1,loudnorm=I=-16:TP=-1.5:LRA=11,apad=pad_dur=0.25
   ```
   Encoded mono at `24000 Hz`, **`64k` CBR MP3** (`libmp3lame`). Automatically prunes stale `.mp3` files and hash keys when beat IDs are renamed or removed.

## 5. Offline `faster-whisper` Cue, Caption & Quote Alignment
Pipeline: `.\.venv\Scripts\python.exe scripts/align_ocr_atlas_tour_cues.py <unitId> --overwrite-chunks`
- Uses local CPU `int8` `base.en` (`$0.00` cost, zero cloud calls) with `initial_prompt=beat.text` and ancient-year digit expansion.
- **Required outputs:**
  - Exact `beat.durationSec`.
  - Sequential word-locked `beat.mapCues[]`: `{ triggerPhrase, atSec, atPct, highlightSite, camera, routeProgress }`. **Hard fail** (zero save) if any `triggerPhrase` misses.
  - Crisp 1–2 line `beat.captionChunks[]` (`8–16` words, preferring sentence/clause breaks) so desktop and mobile caption strips never overflow into walls of text.
  - Witness `plate.quoteChunks[]` (`4–9` words) for phrase-by-phrase illumination during playback (full readability when paused).

## 6. Interactive Playback & Teacher Classroom Contract (`src/ocr_ancient_atlas.js`)
- `requestAnimationFrame`-driven `syncTourPlaybackAt(sec, isLivePlay)` for smooth 60fps mid-beat `mapCues[]`, single-chunk captions, and `.ocr-tour-plate-quote.is-karaoke` highlighting.
- **Route reveal:** Use `sliceProjectedPolyline()` + `data-route-frac` chevron gating (never `stroke-dashoffset` with `vector-effect="non-scaling-stroke"`).
- **Subtle plate cross-fade:** `.ocr-tour-plate` animates in with `@keyframes ocr-plate-enter` (`0.28s ease-out`, respecting `prefers-reduced-motion: reduce`).
- **Teacher "Pause on Witness" (`Witness ⏸`):** Every Witness beat SHOULD define a concise `discussionPrompt` (AO3 source-disagreement focus; never use `"Hinge"` labels). When toggled ON, playback pauses automatically at the end of each Witness beat, displaying the `.ocr-tour-discuss-box` (`Class Discussion • Paused on Witness` + `▶ Continue Tour`).
- **Controls:** Clickable `.ocr-tour-progress-track` for intra-beat scrubbing; keyboard shortcuts (`Space`, `ArrowLeft`, `ArrowRight`) active only while inside the tour dialog and cleaned up on close.
- **Unobstructed parchment map:** Dark-slate Witness/Artefact Plate stays docked in the right pane (desktop) or below the map (mobile). Hide `.ocr-atlas-tour-launch-btn` while `.is-tour-active`.
- **1080p MP4 Export (`scripts/export_ocr_atlas_tour_video.mjs`):** Run `node scripts/export_ocr_atlas_tour_video.mjs <unitId> [--chapter KT1]` to render broadcast-ready `1920×1080` H.264/AAC documentaries into `exports/youtube/` via `setExportMode(true)` (gitignored).

## 7. Museum Visual Provenance & Eyes-First Gate
- **Zero AI Images & Zero Modern Tourists:** Every `plate.image` must be commercial-cleared (`PD`, `CC0`, `CC BY/SA`, `OGL v3.0`) under `public/images/ocr_ancient/` and visually inspected via `read_file` before wiring.
- Include authentic museum accession numbers and credits (`BM 36761`, `BM 1919,0820.1`, etc.) in `plate.locus` / `plate.credit`.

## 8. Release Verification Checklist (All 6 Mandatory)
0. **Mandatory Silent Critic Gate (`$0` TTS):** Run `node scripts/audit_ocr_atlas_tours.cjs <unitId>` (or with no arg to verify all 4 units) **before** the first commit/push. Hard-fails on route backtracks (`> 0.005`), late `mapCues` (`< 2.0s` left), dangling caption stop-word splits, consecutive duplicate `plate.image`s, missing `discussionPrompt`/`quoteChunks`, invalid exporter lesson URLs, non-Studio `ttsEngine`, or `"Hinge"` labels. Visually inspect rendered map PNGs specifically for ambient river/region label collisions (e.g. `SABINUM` / `Tiber`).
1. **Loudness check:** Verify sample clips from all 3 voices via `ffmpeg -i <mp3> -af ebur128 -f null -` (target `-16 LUFS` ± `1.5 LU`, no clipping).
2. **Ears-First Listening Audit:** Call `read_file` on >= 6 synthesized MP3s across all 3 voices (including short 5–7s Witness clips and year-heavy beats) confirming natural British BC years, balanced loudness, and accurate Greek/Latin/Near Eastern proper nouns.
3. **Build & Chromium QA:** Run `npm run build`; screenshot desktop (`1440×900`) and mobile (`390×844`) across Witness illumination (`simulateTime()`), mid-beat `mapCue` camera pan + route slice, and single-chunk captions (`0` console errors, `0` broken images, `0` overlap). Inspect every PNG via `read_file`.
4. **Sanitization & Security:** Pass `npm run audit:security`, `npm run audit:privacy`, and `node scripts/verify_sanitization.cjs`.
5. **Atomic R2 + Git Publish:** Run `npm run sync:audio:r2` and immediately commit + `git push origin main` in the same release window so live `historystep.co.uk/data/ocr_atlas_tours/<unitId>.json` never desyncs from `media.historystep.co.uk`. Verify `HTTP 200` on both live JSON and a newly minted MP3.
