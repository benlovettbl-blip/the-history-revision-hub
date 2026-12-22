#!/usr/bin/env python3
r"""
scripts/align_ocr_atlas_tour_cues.py

Offline word-level timestamp aligner for OCR Ancient History Guided Campaign Tours
(`public/data/ocr_atlas_tours/<unitId>.json`).

Uses local `faster-whisper` (`word_timestamps=True`, $0.00 cost, zero cloud calls):
  - Updates `beat.durationSec` from decoded audio duration.
  - Matches every visual/camera cue in `beat.mapCues[]` by `triggerPhrase` sequentially
    and writes exact `atSec` and `atPct`. Exits non-zero without saving if any cue misses.
  - Splits `beat.text` into clean 1-2 line documentary `beat.captionChunks[]`
    (`8-16 words` preferring sentence/clause breaks) aligned to Whisper word timestamps.
  - Splits Witness quotes (`plate.kind == "witness"`) into short `plate.quoteChunks[]`
    (`4-9 words`) aligned to Whisper word timestamps for live phrase illumination.

Usage:
  .\.venv\Scripts\python.exe scripts/align_ocr_atlas_tour_cues.py ocr_alexander --overwrite-chunks
  .\.venv\Scripts\python.exe scripts/align_ocr_atlas_tour_cues.py ocr_alexander --dry-run
"""

from __future__ import annotations

import argparse
import difflib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent

NUM_WORDS = {
    "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five",
    "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten",
    "11": "eleven", "12": "twelve", "13": "thirteen", "14": "fourteen", "15": "fifteen",
    "16": "sixteen", "17": "seventeen", "18": "eighteen", "19": "nineteen", "20": "twenty",
}

TENS_MAP = {
    2: "twenty", 3: "thirty", 4: "forty", 5: "fifty",
    6: "sixty", 7: "seventy", 8: "eighty", 9: "ninety",
}


def num_to_tokens(num_str: str) -> list[str]:
    """Expand 3-digit ancient years (e.g. 331 -> three thirty one) for alignment."""
    if num_str in NUM_WORDS:
        return [NUM_WORDS[num_str]]
    if len(num_str) == 3 and num_str.isdigit():
        h = NUM_WORDS.get(num_str[0], num_str[0])
        rem = int(num_str[1:])
        if rem == 0:
            return [h, "hundred"]
        if rem < 10:
            return [h, "oh", NUM_WORDS[str(rem)]]
        if rem < 20:
            return [h, NUM_WORDS[str(rem)]]
        t = TENS_MAP.get(rem // 10, "")
        o = NUM_WORDS.get(str(rem % 10), "") if rem % 10 else ""
        return [x for x in (h, t, o) if x]
    return [num_str]


def norm_tokens(text: str) -> list[str]:
    """Normalize text into comparable lowercase alphanumeric tokens."""
    cleaned = str(text or "").lower()
    cleaned = re.sub(r"[-–—/'’]", " ", cleaned)
    cleaned = re.sub(r"[^a-z0-9\s]", "", cleaned)
    out: list[str] = []
    for tok in cleaned.split():
        if not tok:
            continue
        out.extend(num_to_tokens(tok))
    return out


TRAILING_STOPWORDS = {
    "the", "a", "an", "of", "to", "in", "on", "at", "by", "for", "with", "from",
    "and", "or", "as", "i", "who", "that", "his", "her", "their", "its",
    "is", "was", "were", "be",
}


def split_script_into_chunks(text: str, min_words: int = 8, max_words: int = 16) -> list[str]:
    """Split clean author prose into crisp 1-2 line documentary chunks."""
    raw = re.sub(r"\s+", " ", str(text or "").strip())
    if not raw:
        return []
    words = raw.split(" ")
    if len(words) <= max_words:
        return [raw]

    chunks: list[str] = []
    start = 0
    total = len(words)

    while start < total:
        remaining = total - start
        if remaining <= max_words:
            chunks.append(" ".join(words[start:total]))
            break

        window_end = min(total, start + max_words)
        strong_break = None
        soft_break = None
        for idx in range(window_end - 1, start + min_words - 2, -1):
            w = words[idx]
            if re.search(r"[.!?]['\"\u201d\u2019)]*$", w):
                strong_break = idx + 1
                break
            if soft_break is None and re.search(r"[,;:—–]$", w):
                soft_break = idx + 1

        cut = strong_break or soft_break or window_end
        if total - cut < 4 and total - start > min_words + 3:
            cut = max(start + min_words, total - 5)

        min_cut = start + max(3, min_words - 2)
        while cut < total and cut > min_cut:
            tail_word = re.sub(r"[^a-z]", "", words[cut - 1].lower())
            if tail_word in TRAILING_STOPWORDS:
                cut -= 1
            else:
                break

        chunks.append(" ".join(words[start:cut]).strip())
        start = cut

    return [c for c in chunks if c]


def find_trigger_start(
    phrase: str,
    whisper_words: list[dict[str, Any]],
    cursor: int,
    min_score: float = 0.68,
) -> tuple[int, float, float] | None:
    """Find best sequential window match for `phrase` starting at `cursor`."""
    p_toks = norm_tokens(phrase)
    if not p_toks or not whisper_words:
        return None
    p_joined = " ".join(p_toks)
    n_p = len(p_toks)
    n_w = len(whisper_words)

    best: tuple[float, int, float] | None = None
    win_sizes = sorted({max(1, n_p - 1), n_p, n_p + 1, n_p + 2})

    for i in range(cursor, n_w):
        for wlen in win_sizes:
            j = i + wlen
            if j > n_w:
                continue
            cand_toks = [t for item in whisper_words[i:j] for t in item["toks"]]
            if not cand_toks:
                continue
            cand_joined = " ".join(cand_toks)
            if cand_joined == p_joined:
                return (i, float(whisper_words[i]["start"]), 1.0)
            score = difflib.SequenceMatcher(None, p_joined, cand_joined).ratio()
            if cand_toks[0] == p_toks[0]:
                score += 0.05
            if best is None or score > best[0]:
                best = (score, i, float(whisper_words[i]["start"]))

    if best and best[0] >= min_score:
        return (best[1], best[2], min(1.0, best[0]))
    return None


def align_chunks_to_words(
    chunks: list[str],
    whisper_words: list[dict[str, Any]],
    duration: float,
) -> list[dict[str, Any]]:
    """Map script chunks onto exact monotonic Whisper word timestamps."""
    if not chunks:
        return []
    if not whisper_words:
        total_w = sum(max(1, len(c.split())) for c in chunks)
        t = 0.0
        out = []
        for c in chunks:
            span = (max(1, len(c.split())) / total_w) * duration
            out.append({"startSec": round(t, 2), "endSec": round(t + span, 2), "text": c})
            t += span
        return out

    script_toks: list[str] = []
    chunk_tok_ranges: list[tuple[int, int]] = []
    for c in chunks:
        s_idx = len(script_toks)
        toks = norm_tokens(c) or ["x"]
        script_toks.extend(toks)
        chunk_tok_ranges.append((s_idx, len(script_toks)))

    w_toks: list[str] = []
    w_starts: list[float] = []
    w_ends: list[float] = []
    for item in whisper_words:
        toks = item["toks"] or ["x"]
        for t in toks:
            w_toks.append(t)
            w_starts.append(float(item["start"]))
            w_ends.append(float(item["end"]))

    sm = difflib.SequenceMatcher(None, script_toks, w_toks, autojunk=False)
    s_to_w: list[int | None] = [None] * len(script_toks)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                s_to_w[i1 + k] = j1 + k
        elif tag == "replace" and (j2 - j1) > 0:
            for k in range(i2 - i1):
                rel = int((k / max(1, i2 - i1)) * (j2 - j1))
                s_to_w[i1 + k] = min(j2 - 1, j1 + rel)

    last_known = 0
    for i in range(len(s_to_w)):
        if s_to_w[i] is not None:
            last_known = s_to_w[i]  # type: ignore[assignment]
        else:
            s_to_w[i] = last_known

    out_chunks: list[dict[str, Any]] = []
    prev_end = 0.0
    for idx, (c_text, (s1, s2)) in enumerate(zip(chunks, chunk_tok_ranges)):
        w1 = max(0, min(len(w_toks) - 1, s_to_w[s1] or 0))
        w2 = max(w1, min(len(w_toks) - 1, s_to_w[s2 - 1] or w1))
        st = 0.0 if idx == 0 else max(prev_end, w_starts[w1])
        en = round(duration, 2) if idx == len(chunks) - 1 else max(st + 0.35, w_ends[w2])
        en = min(round(duration, 2), round(en, 2))
        st = min(en, round(st, 2))
        out_chunks.append({"startSec": st, "endSec": en, "text": c_text})
        prev_end = en

    return out_chunks


def resolve_mp3_path(audio_src: str) -> Path:
    rel = str(audio_src or "").split("?")[0].lstrip("/")
    return ROOT / "public" / rel


_FFMPEG_BIN: str | None = None


def find_ffmpeg() -> str:
    global _FFMPEG_BIN
    if _FFMPEG_BIN:
        return _FFMPEG_BIN
    found = shutil.which("ffmpeg")
    if found:
        _FFMPEG_BIN = found
        return found
    winget_root = Path.home() / "AppData" / "Local" / "Microsoft" / "WinGet" / "Packages"
    if winget_root.exists():
        matches = sorted(winget_root.rglob("ffmpeg.exe"))
        if matches:
            _FFMPEG_BIN = str(matches[-1])
            return _FFMPEG_BIN
    return "ffmpeg"


def decode_mp3_to_pcm16k(mp3_path: Path) -> np.ndarray:
    """Decode MP3 to 16kHz mono float32 PCM via PyAV (in-process) with ffmpeg fallback."""
    try:
        import av  # type: ignore

        container = av.open(str(mp3_path))
        resampler = av.AudioResampler(format="s16", layout="mono", rate=16000)
        chunks: list[np.ndarray] = []
        for frame in container.decode(audio=0):
            for resampled in resampler.resample(frame):
                arr = resampled.to_ndarray()
                chunks.append(arr.reshape(-1))
        for resampled in resampler.resample(None):
            arr = resampled.to_ndarray()
            chunks.append(arr.reshape(-1))
        container.close()
        if not chunks:
            return np.zeros(0, dtype=np.float32)
        pcm = np.concatenate(chunks).astype(np.float32) / 32768.0
        return pcm
    except Exception:
        cmd = [
            find_ffmpeg(), "-nostdin", "-threads", "0", "-i", str(mp3_path),
            "-f", "s16le", "-ac", "1", "-acodec", "pcm_s16le", "-ar", "16000", "-",
        ]
        out = subprocess.run(cmd, capture_output=True, check=True)
        return np.frombuffer(out.stdout, np.int16).flatten().astype(np.float32) / 32768.0


def main() -> int:
    parser = argparse.ArgumentParser(description="Align OCR Atlas Tour map cues, captions & witness quotes via faster-whisper")
    parser.add_argument("unit_id", nargs="?", default="ocr_alexander", help="Unit ID under public/data/ocr_atlas_tours/")
    parser.add_argument("--model", default="base.en", help="faster-whisper model name (default: base.en)")
    parser.add_argument("--dry-run", action="store_true", help="Print alignment report without modifying JSON")
    parser.add_argument("--overwrite-chunks", action="store_true", help="Generate/overwrite captionChunks[] & quoteChunks[]")
    parser.add_argument("--beat", default="", help="Optional comma-separated beat IDs to align (leaves other beats untouched)")
    args = parser.parse_args()
    beat_filter = {x.strip() for x in str(args.beat or "").split(",") if x.strip()}

    json_path = ROOT / "public" / "data" / "ocr_atlas_tours" / f"{args.unit_id}.json"
    if not json_path.exists():
        print(f"ERROR: Missing tour JSON: {json_path}", file=sys.stderr)
        return 1

    data = json.loads(json_path.read_text(encoding="utf-8"))
    print(f"Loading faster-whisper model '{args.model}' (CPU int8, offline)...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    unmatched: list[str] = []
    aligned_beats = 0
    total_cues = 0

    for ch in data.get("chapters", []):
        for beat in ch.get("beats", []):
            beat_id = beat.get("id", "?")
            if beat_filter and beat_id not in beat_filter:
                continue
            audio_src = beat.get("audioSrc", "")
            mp3_path = resolve_mp3_path(audio_src)
            if not mp3_path.exists():
                print(f"ERROR [{beat_id}]: MP3 missing: {mp3_path}", file=sys.stderr)
                return 1

            beat_text = beat.get("text") or ""
            audio_np = decode_mp3_to_pcm16k(mp3_path)

            def _run_transcribe(prompt_val: str | None, beam: int = 5):
                segs, inf = model.transcribe(
                    audio_np,
                    word_timestamps=True,
                    vad_filter=False,
                    initial_prompt=prompt_val,
                    condition_on_previous_text=False,
                    beam_size=beam,
                )
                words_out: list[dict[str, Any]] = []
                for seg in segs:
                    for w in (seg.words or []):
                        words_out.append({
                            "word": w.word.strip(),
                            "toks": norm_tokens(w.word),
                            "start": float(w.start),
                            "end": float(w.end),
                        })
                return float(inf.duration or 0.0), words_out

            duration, whisper_words = _run_transcribe(beat_text, beam=1)
            min_expected = max(4, int(len(beat_text.split()) * 0.65))
            if len(whisper_words) < min_expected:
                print(
                    f"  ↻ [{beat_id}] Retrying without initial_prompt (got {len(whisper_words)}/{len(beat_text.split())} words)...",
                    flush=True,
                )
                duration, whisper_words = _run_transcribe(None, beam=5)

            aligned_beats += 1
            print(f"\n=== {beat_id} ({mp3_path.name}) | dur={duration:.2f}s | words={len(whisper_words)} ===", flush=True)

            if not args.dry_run:
                beat["durationSec"] = round(duration, 2)

            # Match mapCues[] triggerPhrases sequentially
            cursor = 0
            prev_cue_sec = 0.0
            for c_idx, cue in enumerate(beat.get("mapCues", [])):
                trig = str(cue.get("triggerPhrase") or "").strip()
                if not trig:
                    continue
                total_cues += 1
                hit = find_trigger_start(trig, whisper_words, cursor)
                if not hit:
                    msg = f"{beat_id} mapCue#{c_idx}: triggerPhrase not found -> {trig!r}"
                    unmatched.append(msg)
                    print(f"  ✗ UNMATCHED mapCue#{c_idx}: {trig!r}")
                    continue
                match_idx, raw_start, score = hit
                cursor = match_idx
                offset = float(cue.get("triggerOffsetSec", -0.12))
                at_sec = round(max(0.0, min(duration - 0.1, raw_start + offset)), 2)
                if duration > 3.0 and (duration - at_sec) < 2.2:
                    at_sec = round(max(prev_cue_sec + 0.5, duration - 2.3), 2)
                prev_cue_sec = at_sec
                at_pct = round((at_sec / duration) * 100.0, 1) if duration > 0 else 0.0
                print(f"  ✓ mapCue#{c_idx}: {trig!r} -> {cue.get('highlightSite')} @ {at_sec:.2f}s ({at_pct}%) [score={score:.2f}]")
                if not args.dry_run:
                    cue["atSec"] = at_sec
                    cue["atPct"] = at_pct

            # Single-chunk captions (8-16 words)
            raw_chunks = split_script_into_chunks(beat_text, min_words=8, max_words=16)
            timed_chunks = align_chunks_to_words(raw_chunks, whisper_words, duration)
            print(f"  Caption chunks ({len(timed_chunks)}):")
            for cc in timed_chunks:
                print(f"    [{cc['startSec']:5.2f}s – {cc['endSec']:5.2f}s] {cc['text']}")
            if not args.dry_run and (args.overwrite_chunks or not beat.get("captionChunks")):
                beat["captionChunks"] = timed_chunks

            # Witness quote phrase-level illumination chunks (4-9 words)
            plate = beat.get("plate") or {}
            if plate.get("kind") == "witness" and plate.get("quote"):
                q_raw = split_script_into_chunks(str(plate["quote"]), min_words=4, max_words=9)
                q_timed = align_chunks_to_words(q_raw, whisper_words, duration)
                print(f"  Quote chunks ({len(q_timed)}):")
                for qc in q_timed:
                    print(f"    [{qc['startSec']:5.2f}s – {qc['endSec']:5.2f}s] {qc['text']}")
                if not args.dry_run and (args.overwrite_chunks or not plate.get("quoteChunks")):
                    plate["quoteChunks"] = q_timed

    if unmatched and not args.dry_run:
        print(f"\nERROR: {len(unmatched)}/{total_cues} mapCue triggerPhrase(s) failed to match. JSON was NOT saved.", file=sys.stderr)
        for u in unmatched:
            print(f"  - {u}", file=sys.stderr)
        return 1

    if not args.dry_run:
        json_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"\n✅ Saved {aligned_beats} aligned beats ({total_cues} mapCues) to {json_path}")
    else:
        print(f"\n✅ Dry run complete ({aligned_beats} beat(s), {total_cues} mapCues, {len(unmatched)} unmatched).")

    return 0 if not unmatched else 1


if __name__ == "__main__":
    raise SystemExit(main())
